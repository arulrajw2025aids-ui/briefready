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

export interface EditableBrief {
  projectTitle: string;
  projectOverview: string;
  confirmedObjectives: string[];
  confirmedDeliverables: string[];
  confirmedFeatures: string[];
  constraints: string[];
  timeline: string;
  responsibilities: string[];
  acceptanceCriteria: string[];
}

export interface ChecklistItem {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  isCustom?: boolean;
}

export interface EditableQuestion {
  id: string;
  question: string;
  priority: PriorityLevel;
}

export interface SavedProject {
  id: string;
  createdAt: string;
  updatedAt: string;
  originalRequest: string;
  analysis: AnalysisResult;
  brief: EditableBrief;
  checklist: ChecklistItem[];
  questions: EditableQuestion[];
}

export type AppTheme = 'clean-light' | 'warm-paper' | 'cool-slate';

export interface AppSettings {
  theme: AppTheme;
}

export interface ApiHealthStatus {
  status: string;
  service: string;
  provider: string;
  model: string;
  aiConfigured: boolean;
  database?: {
    provider: string;
    configured: boolean;
    connected: boolean;
  };
  rateLimit?: {
    windowMs: number;
    maxRequests: number;
  };
  timestamp: string;
}
