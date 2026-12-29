export type PriorityLevel = 'high' | 'medium' | 'low';

export interface ConfirmedRequirement {
  title: string;
  description: string;
  category: string;
  evidence: string;
}

export interface UnclearRequirement {
  title: string;
  description: string;
  evidence: string;
  reason: string;
  clarificationNeeded: string;
}

export interface MissingInformationItem {
  field: string;
  reason: string;
  priority: PriorityLevel;
}

export interface VagueTerm {
  term: string;
  evidence: string;
  explanation: string;
  suggestion: string;
}

export interface DeliverableItem {
  title: string;
  description: string;
}

export interface ClientQuestion {
  question: string;
  priority: PriorityLevel;
}

export interface AnalysisResult {
  projectTitle: string;
  projectOverview: string;
  confirmedObjectives: string[];
  confirmedRequirements: ConfirmedRequirement[];
  unclearRequirements: UnclearRequirement[];
  missingInformation: MissingInformationItem[];
  vagueTerms: VagueTerm[];
  deliverables: DeliverableItem[];
  clientQuestions: ClientQuestion[];
  constraints: string[];
  timeline: string;
  responsibilities: string[];
  acceptanceCriteria: string[];
  verificationMeta?: {
    rejectedUnverifiedCount: number;
    modelUsed: string;
    analyzedAt: string;
  };
}
