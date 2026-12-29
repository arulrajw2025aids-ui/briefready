import { z } from 'zod';

export const analyzeRequestSchema = z.object({
  projectRequest: z
    .string({
      required_error: 'Project request text is required.',
      invalid_type_error: 'Project request must be a string.',
    })
    .trim()
    .min(15, 'Please provide at least 15 characters describing the client request.')
    .max(15000, 'Project request exceeds the maximum limit of 15,000 characters.'),
});

export const prioritySchema = z.enum(['high', 'medium', 'low']).catch('medium');

export const confirmedRequirementSchema = z.object({
  title: z.string().trim().min(1),
  description: z.string().trim().min(1),
  category: z.string().trim().min(1).default('General'),
  evidence: z.string().trim().min(1),
});

export const unclearRequirementSchema = z.object({
  title: z.string().trim().min(1),
  description: z.string().trim().min(1),
  evidence: z.string().trim().min(1),
  reason: z.string().trim().min(1),
  clarificationNeeded: z.string().trim().min(1),
});

export const missingInformationSchema = z.object({
  field: z.string().trim().min(1),
  reason: z.string().trim().min(1),
  priority: prioritySchema,
});

export const vagueTermSchema = z.object({
  term: z.string().trim().min(1),
  evidence: z.string().trim().min(1),
  explanation: z.string().trim().min(1),
  suggestion: z.string().trim().min(1),
});

export const deliverableSchema = z.object({
  title: z.string().trim().min(1),
  description: z.string().trim().min(1),
});

export const clientQuestionSchema = z.object({
  question: z.string().trim().min(1),
  priority: prioritySchema,
});

export const analysisResponseSchema = z.object({
  projectTitle: z.string().trim().min(1).default('Untitled Project Brief'),
  projectOverview: z.string().trim().min(1),
  confirmedObjectives: z.array(z.string().trim().min(1)).default([]),
  confirmedRequirements: z.array(confirmedRequirementSchema).default([]),
  unclearRequirements: z.array(unclearRequirementSchema).default([]),
  missingInformation: z.array(missingInformationSchema).default([]),
  vagueTerms: z.array(vagueTermSchema).default([]),
  deliverables: z.array(deliverableSchema).default([]),
  clientQuestions: z.array(clientQuestionSchema).default([]),
  constraints: z.array(z.string().trim().min(1)).default([]),
  timeline: z.string().trim().min(1).default('To be confirmed'),
  responsibilities: z.array(z.string().trim().min(1)).default([]),
  acceptanceCriteria: z.array(z.string().trim().min(1)).default([]),
});

export type AnalyzeRequestInput = z.infer<typeof analyzeRequestSchema>;
export type ValidatedAnalysisResponse = z.infer<typeof analysisResponseSchema>;
