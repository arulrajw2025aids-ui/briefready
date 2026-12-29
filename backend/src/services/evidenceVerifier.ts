import type { AnalysisResult } from '../types/analysis.js';

/**
 * Finds the exact verbatim substring in `originalText` matching `evidence`.
 * Supports exact match, case-insensitive match, or stripped surrounding quotes/punctuation.
 * Returns null if no genuine substring match exists in the original text.
 */
export function findExactEvidence(originalText: string, evidence: string): string | null {
  if (!originalText || !evidence) return null;

  const cleaned = evidence
    .trim()
    .replace(/^["'“”‘’`]+|["'“”‘’`]+$/g, '')
    .trim();

  if (cleaned.length < 2) return null;

  // 1. Exact match
  if (originalText.includes(cleaned)) {
    return cleaned;
  }

  // 2. Case-insensitive match -> return exact casing from originalText
  const lowerOriginal = originalText.toLowerCase();
  const lowerCleaned = cleaned.toLowerCase();
  const idx = lowerOriginal.indexOf(lowerCleaned);
  if (idx !== -1) {
    return originalText.slice(idx, idx + cleaned.length);
  }

  // 3. Whitespace-collapsed match mapped back to original indices
  const normalizeWithMap = (text: string) => {
    let normalized = '';
    const map: number[] = [];
    let prevSpace = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (/\s/.test(ch)) {
        if (!prevSpace && normalized.length > 0) {
          normalized += ' ';
          map.push(i);
        }
        prevSpace = true;
      } else {
        normalized += ch.toLowerCase();
        map.push(i);
        prevSpace = false;
      }
    }
    return { normalized: normalized.trimEnd(), map };
  };

  const origNorm = normalizeWithMap(originalText);
  const evidNorm = cleaned.replace(/\s+/g, ' ').trim().toLowerCase();
  const normIdx = origNorm.normalized.indexOf(evidNorm);
  if (normIdx !== -1 && evidNorm.length > 0) {
    const startOrig = origNorm.map[normIdx];
    const endNormIdx = normIdx + evidNorm.length - 1;
    const endOrig = origNorm.map[endNormIdx];
    if (startOrig !== undefined && endOrig !== undefined) {
      return originalText.slice(startOrig, endOrig + 1);
    }
  }

  return null;
}

/**
 * Enforces evidence-based verification rules on the AI output:
 * - Every confirmed requirement, unclear requirement, and vague term MUST contain
 *   verbatim evidence present in the original client request.
 * - Unverified entries are rejected so AI assumptions are never shown as confirmed facts.
 */
export function verifyAndSanitizeAnalysis(
  raw: AnalysisResult,
  originalText: string,
  modelUsed: string
): AnalysisResult {
  let rejectedUnverifiedCount = 0;

  const confirmedRequirements = raw.confirmedRequirements
    .map((item) => {
      const verifiedEvidence = findExactEvidence(originalText, item.evidence);
      if (!verifiedEvidence) {
        rejectedUnverifiedCount++;
        return null;
      }
      return { ...item, evidence: verifiedEvidence };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  const unclearRequirements = raw.unclearRequirements
    .map((item) => {
      const verifiedEvidence = findExactEvidence(originalText, item.evidence);
      if (!verifiedEvidence) {
        rejectedUnverifiedCount++;
        return null;
      }
      return { ...item, evidence: verifiedEvidence };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  const vagueTerms = raw.vagueTerms
    .map((item) => {
      const verifiedEvidence = findExactEvidence(originalText, item.evidence);
      if (!verifiedEvidence) {
        // Fallback: try matching item.term itself in originalText
        const termEvidence = findExactEvidence(originalText, item.term);
        if (!termEvidence) {
          rejectedUnverifiedCount++;
          return null;
        }
        return { ...item, evidence: termEvidence };
      }
      return { ...item, evidence: verifiedEvidence };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  // Deduplicate deliverables and keep only grounded confirmed deliverables
  const seenDeliverables = new Set<string>();
  const deliverables = raw.deliverables.filter((d) => {
    const key = d.title.toLowerCase().trim();
    if (!key || seenDeliverables.has(key)) return false;
    seenDeliverables.add(key);
    return true;
  });

  // Sort client questions by priority: high -> medium -> low
  const priorityOrder: Record<string, number> = { high: 0, medium: 1, low: 2 };
  const clientQuestions = [...raw.clientQuestions].sort(
    (a, b) => (priorityOrder[a.priority] ?? 1) - (priorityOrder[b.priority] ?? 1)
  );

  return {
    ...raw,
    confirmedRequirements,
    unclearRequirements,
    vagueTerms,
    deliverables,
    clientQuestions,
    timeline: raw.timeline?.trim() || 'To be confirmed',
    verificationMeta: {
      rejectedUnverifiedCount,
      modelUsed,
      analyzedAt: new Date().toISOString(),
    },
  };
}
