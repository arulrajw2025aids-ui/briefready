import mongoose from 'mongoose';
import { assertDbReady } from '../config/db.js';
import { AppError } from '../middleware/errorHandler.js';
import { ProjectModel, type ProjectDocument } from '../models/Project.js';

function serializeProject(doc: ProjectDocument) {
  return {
    id: doc._id.toString(),
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
    originalRequest: doc.originalRequest,
    analysis: doc.analysis,
    brief: doc.brief,
    checklist: doc.checklist,
    questions: doc.questions,
  };
}

export async function listUserProjects(userId: string) {
  await assertDbReady();
  const docs = await ProjectModel.find({ userId: new mongoose.Types.ObjectId(userId) })
    .sort({ updatedAt: -1 })
    .lean();

  return docs.map((doc) => ({
    id: doc._id.toString(),
    createdAt: new Date(doc.createdAt).toISOString(),
    updatedAt: new Date(doc.updatedAt).toISOString(),
    originalRequest: doc.originalRequest,
    analysis: doc.analysis,
    brief: doc.brief,
    checklist: doc.checklist,
    questions: doc.questions,
  }));
}

export async function getUserProjectById(userId: string, projectId: string) {
  await assertDbReady();
  if (!mongoose.Types.ObjectId.isValid(projectId)) {
    throw new AppError('Project brief not found.', 404, 'PROJECT_NOT_FOUND');
  }

  const doc = await ProjectModel.findOne({
    _id: new mongoose.Types.ObjectId(projectId),
    userId: new mongoose.Types.ObjectId(userId),
  });

  if (!doc) {
    throw new AppError('Project brief not found.', 404, 'PROJECT_NOT_FOUND');
  }

  return serializeProject(doc);
}

export async function createUserProject(userId: string, payload: Record<string, unknown>) {
  await assertDbReady();
  const doc = await ProjectModel.create({
    ...payload,
    userId: new mongoose.Types.ObjectId(userId),
  });
  return serializeProject(doc);
}

export async function updateUserProject(
  userId: string,
  projectId: string,
  updates: Record<string, unknown>
) {
  await assertDbReady();
  if (!mongoose.Types.ObjectId.isValid(projectId)) {
    throw new AppError('Project brief not found.', 404, 'PROJECT_NOT_FOUND');
  }

  const doc = await ProjectModel.findOneAndUpdate(
    {
      _id: new mongoose.Types.ObjectId(projectId),
      userId: new mongoose.Types.ObjectId(userId),
    },
    { $set: updates },
    { new: true }
  );

  if (!doc) {
    throw new AppError('Project brief not found.', 404, 'PROJECT_NOT_FOUND');
  }

  return serializeProject(doc);
}

export async function deleteUserProject(userId: string, projectId: string) {
  await assertDbReady();
  if (!mongoose.Types.ObjectId.isValid(projectId)) {
    throw new AppError('Project brief not found.', 404, 'PROJECT_NOT_FOUND');
  }

  const deleted = await ProjectModel.findOneAndDelete({
    _id: new mongoose.Types.ObjectId(projectId),
    userId: new mongoose.Types.ObjectId(userId),
  });

  if (!deleted) {
    throw new AppError('Project brief not found.', 404, 'PROJECT_NOT_FOUND');
  }
}

export async function clearUserProjects(userId: string) {
  await assertDbReady();
  await ProjectModel.deleteMany({ userId: new mongoose.Types.ObjectId(userId) });
}
