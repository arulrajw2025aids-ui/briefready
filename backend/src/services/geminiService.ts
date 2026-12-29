import { GoogleGenAI, Type } from '@google/genai';
import { env, isAiConfigured } from '../config/env.js';
import { AppError } from '../middleware/errorHandler.js';
import { analysisResponseSchema } from '../schemas/analysisSchema.js';
import type { AnalysisResult } from '../types/analysis.js';
import { verifyAndSanitizeAnalysis } from './evidenceVerifier.js';

const SYSTEM_INSTRUCTION = `You are BriefReady, a senior software architect and technical project analyst.
Your job is to analyze a raw client project request and extract ONLY what is explicitly stated, while surfacing ambiguities, missing project-critical decisions, vague terms, confirmed deliverables, and concise client clarification questions.

STRICT RULES:
1. NEVER invent, assume, or extrapolate requirements, technologies, payment gateways, deadlines, budgets, or responsibilities that the client did not state.
2. Every item in "confirmedRequirements", "unclearRequirements", and "vagueTerms" MUST include an "evidence" field containing an EXACT, verbatim substring copied directly from the client's input text. Do not paraphrase or alter punctuation inside "evidence".
3. "confirmedRequirements": Include ONLY concrete features, domain facts, or responsibilities explicitly stated by the client.
4. "unclearRequirements": Include requirements the client mentioned that lack concrete specifications (e.g. "modern and attractive", "ASAP", "fast", "simple"). Explain why it is unclear and what clarification is needed.
5. "missingInformation": Identify important project decisions that are absent AND relevant to the specific project type (e.g. number of pages, budget, exact delivery date, payment gateway, content responsibilities beyond what was offered, hosting/deployment, target audience, integrations, acceptance criteria). Do NOT blindly list irrelevant categories.
6. "vagueTerms": Detect subjective or ambiguous words/phrases (such as "modern", "attractive", "simple", "professional", "fast", "ASAP", "user-friendly", "complete", "high quality", etc.) with exact "evidence", "explanation", and a "suggestion" clarification question.
7. "deliverables": Include ONLY deliverables grounded in confirmed requirements. Never include unconfirmed or assumed deliverables.
8. "confirmedObjectives": Summarize only confirmed goals explicitly expressed by the client.
9. "timeline": Set to "To be confirmed" unless a concrete date or duration is explicitly given (vague terms like "ASAP" mean timeline MUST be "To be confirmed").
10. "constraints", "responsibilities", "acceptanceCriteria": Include ONLY facts explicitly stated in the request (e.g., "Client will provide product images" under responsibilities). Leave empty array [] if not stated.
11. "clientQuestions": Generate short, polite, professional questions directly tied to the unclear and missing items, prioritized as "high", "medium", or "low".
12. Return strictly valid JSON matching the requested schema.`;

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    projectTitle: { type: Type.STRING },
    projectOverview: { type: Type.STRING },
    confirmedObjectives: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    confirmedRequirements: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          category: { type: Type.STRING },
          evidence: { type: Type.STRING },
        },
        required: ['title', 'description', 'category', 'evidence'],
      },
    },
    unclearRequirements: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          evidence: { type: Type.STRING },
          reason: { type: Type.STRING },
          clarificationNeeded: { type: Type.STRING },
        },
        required: ['title', 'description', 'evidence', 'reason', 'clarificationNeeded'],
      },
    },
    missingInformation: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          field: { type: Type.STRING },
          reason: { type: Type.STRING },
          priority: { type: Type.STRING, enum: ['high', 'medium', 'low'] },
        },
        required: ['field', 'reason', 'priority'],
      },
    },
    vagueTerms: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          term: { type: Type.STRING },
          evidence: { type: Type.STRING },
          explanation: { type: Type.STRING },
          suggestion: { type: Type.STRING },
        },
        required: ['term', 'evidence', 'explanation', 'suggestion'],
      },
    },
    deliverables: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          description: { type: Type.STRING },
        },
        required: ['title', 'description'],
      },
    },
    clientQuestions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          question: { type: Type.STRING },
          priority: { type: Type.STRING, enum: ['high', 'medium', 'low'] },
        },
        required: ['question', 'priority'],
      },
    },
    constraints: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    timeline: { type: Type.STRING },
    responsibilities: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    acceptanceCriteria: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
  },
  required: [
    'projectTitle',
    'projectOverview',
    'confirmedObjectives',
    'confirmedRequirements',
    'unclearRequirements',
    'missingInformation',
    'vagueTerms',
    'deliverables',
    'clientQuestions',
    'constraints',
    'timeline',
    'responsibilities',
    'acceptanceCriteria',
  ],
};

export async function analyzeProjectRequest(projectRequest: string): Promise<AnalysisResult> {
  if (!isAiConfigured()) {
    throw new AppError(
      'Gemini API key is not configured on the server. Add GEMINI_API_KEY to backend/.env and restart the backend.',
      503,
      'AI_NOT_CONFIGURED'
    );
  }

  const ai = new GoogleGenAI({ apiKey: env.geminiApiKey });

  const callModel = async (modelName: string) =>
    ai.models.generateContent({
      model: modelName,
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: `Analyze the following client project request carefully. Remember: copy "evidence" verbatim from the text below.\n\nCLIENT PROJECT REQUEST:\n"""\n${projectRequest}\n"""`,
            },
          ],
        },
      ],
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: 'application/json',
        responseSchema,
        temperature: 0.1,
      },
    });

  let activeModel = env.geminiModel;
  let rawText: string | undefined;
  try {
    let response;
    try {
      response = await callModel(activeModel);
    } catch (firstErr: unknown) {
      const firstMsg = firstErr instanceof Error ? firstErr.message : String(firstErr);
      if (
        (firstMsg.includes('404') || firstMsg.includes('NOT_FOUND')) &&
        activeModel !== 'gemini-3.5-flash-lite'
      ) {
        activeModel = 'gemini-3.5-flash-lite';
        response = await callModel(activeModel);
      } else {
        throw firstErr;
      }
    }

    rawText = response.text;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    const lower = msg.toLowerCase();

    if (lower.includes('429') || lower.includes('quota') || lower.includes('rate')) {
      throw new AppError(
        'Gemini API rate limit or quota exceeded. Please wait a moment and try again.',
        429,
        'GEMINI_RATE_LIMIT'
      );
    }

    if (lower.includes('api key') || lower.includes('401') || lower.includes('403')) {
      throw new AppError(
        'Gemini API authentication failed. Please verify your GEMINI_API_KEY in backend/.env.',
        401,
        'GEMINI_AUTH_ERROR'
      );
    }

    throw new AppError(
      `Failed to analyze request with Gemini AI: ${msg}`,
      502,
      'GEMINI_UPSTREAM_ERROR'
    );
  }

  if (!rawText) {
    throw new AppError(
      'Gemini returned an empty response. Please try again.',
      502,
      'EMPTY_AI_RESPONSE'
    );
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(rawText);
  } catch {
    throw new AppError(
      'AI response was not valid JSON. Please retry the analysis.',
      502,
      'MALFORMED_AI_JSON'
    );
  }

  const validated = analysisResponseSchema.safeParse(parsedJson);
  if (!validated.success) {
    throw new AppError(
      'AI response did not match the required analysis schema.',
      502,
      'AI_SCHEMA_MISMATCH',
      validated.error.errors
    );
  }

  return verifyAndSanitizeAnalysis(validated.data, projectRequest, activeModel);
}
