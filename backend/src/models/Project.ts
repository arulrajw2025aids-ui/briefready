import mongoose, { Schema, type InferSchemaType } from 'mongoose';

const confirmedRequirementSchema = new Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    category: { type: String, required: true },
    evidence: { type: String, required: true },
  },
  { _id: false }
);

const unclearRequirementSchema = new Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    evidence: { type: String, required: true },
    reason: { type: String, required: true },
    clarificationNeeded: { type: String, required: true },
  },
  { _id: false }
);

const missingInformationSchema = new Schema(
  {
    field: { type: String, required: true },
    reason: { type: String, required: true },
    priority: { type: String, enum: ['high', 'medium', 'low'], required: true },
  },
  { _id: false }
);

const vagueTermSchema = new Schema(
  {
    term: { type: String, required: true },
    evidence: { type: String, required: true },
    explanation: { type: String, required: true },
    suggestion: { type: String, required: true },
  },
  { _id: false }
);

const deliverableSchema = new Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
  },
  { _id: false }
);

const clientQuestionSchema = new Schema(
  {
    question: { type: String, required: true },
    priority: { type: String, enum: ['high', 'medium', 'low'], required: true },
  },
  { _id: false }
);

const checklistItemSchema = new Schema(
  {
    id: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String, default: '' },
    completed: { type: Boolean, default: false },
    isCustom: { type: Boolean, default: false },
  },
  { _id: false }
);

const editableQuestionSchema = new Schema(
  {
    id: { type: String, required: true },
    question: { type: String, required: true },
    priority: { type: String, enum: ['high', 'medium', 'low'], required: true },
  },
  { _id: false }
);

const projectSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    originalRequest: {
      type: String,
      required: true,
    },
    analysis: {
      projectTitle: { type: String, required: true },
      projectOverview: { type: String, required: true },
      confirmedObjectives: { type: [String], default: [] },
      confirmedRequirements: { type: [confirmedRequirementSchema], default: [] },
      unclearRequirements: { type: [unclearRequirementSchema], default: [] },
      missingInformation: { type: [missingInformationSchema], default: [] },
      vagueTerms: { type: [vagueTermSchema], default: [] },
      deliverables: { type: [deliverableSchema], default: [] },
      clientQuestions: { type: [clientQuestionSchema], default: [] },
      constraints: { type: [String], default: [] },
      timeline: { type: String, default: 'To be confirmed' },
      responsibilities: { type: [String], default: [] },
      acceptanceCriteria: { type: [String], default: [] },
      verificationMeta: {
        rejectedUnverifiedCount: { type: Number, default: 0 },
        modelUsed: { type: String },
        analyzedAt: { type: String },
      },
    },
    brief: {
      projectTitle: { type: String, required: true },
      projectOverview: { type: String, required: true },
      confirmedObjectives: { type: [String], default: [] },
      confirmedDeliverables: { type: [String], default: [] },
      confirmedFeatures: { type: [String], default: [] },
      constraints: { type: [String], default: [] },
      timeline: { type: String, default: 'To be confirmed' },
      responsibilities: { type: [String], default: [] },
      acceptanceCriteria: { type: [String], default: [] },
    },
    checklist: {
      type: [checklistItemSchema],
      default: [],
    },
    questions: {
      type: [editableQuestionSchema],
      default: [],
    },
  },
  {
    timestamps: true,
    collection: 'projects',
  }
);

projectSchema.index({ userId: 1, updatedAt: -1 });

export type ProjectDocument = InferSchemaType<typeof projectSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const ProjectModel =
  (mongoose.models.Project as mongoose.Model<ProjectDocument>) ||
  mongoose.model<ProjectDocument>('Project', projectSchema);
