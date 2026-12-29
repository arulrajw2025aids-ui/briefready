import { z } from 'zod';
import { analysisResponseSchema, prioritySchema } from './analysisSchema.js';

export const editableBriefSchema = z.object({
  projectTitle: z.string().trim().min(1),
  projectOverview: z.string().trim().min(1),
  confirmedObjectives: z.array(z.string().trim()),
  confirmedDeliverables: z.array(z.string().trim()),
  confirmedFeatures: z.array(z.string().trim()),
  constraints: z.array(z.string().trim()),
  timeline: z.string().trim().min(1),
  responsibilities: z.array(z.string().trim()),
  acceptanceCriteria: z.array(z.string().trim()),
});

export const checklistItemSchema = z.object({
  id: z.string().trim().min(1),
  title: z.string().trim().min(1),
  description: z.string().trim().default(''),
  completed: z.boolean().default(false),
  isCustom: z.boolean().optional(),
});

export const editableQuestionSchema = z.object({
  id: z.string().trim().min(1),
  question: z.string().trim().min(1),
  priority: prioritySchema,
});

export const createProjectSchema = z.object({
  originalRequest: z.string().trim().min(1).max(15000),
  analysis: analysisResponseSchema.extend({
    verificationMeta: z
      .object({
        rejectedUnverifiedCount: z.number(),
        modelUsed: z.string(),
        analyzedAt: z.string(),
      })
      .optional(),
  }),
  brief: editableBriefSchema,
  checklist: z.array(checklistItemSchema),
  questions: z.array(editableQuestionSchema),
});

export const updateProjectSchema = z
  .object({
    brief: editableBriefSchema.optional(),
    checklist: z.array(checklistItemSchema).optional(),
    questions: z.array(editableQuestionSchema).optional(),
  })
  .refine((data) => data.brief || data.checklist || data.questions, {
    message: 'At least one of brief, checklist, or questions must be provided.',
  });
