import type { NextFunction, Response } from 'express';
import type { AuthenticatedRequest } from '../middleware/authMiddleware.js';
import { createProjectSchema, updateProjectSchema } from '../schemas/projectSchema.js';
import {
  clearUserProjects,
  createUserProject,
  deleteUserProject,
  getUserProjectById,
  listUserProjects,
  updateUserProject,
} from '../services/projectService.js';

export async function handleListProjects(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const projects = await listUserProjects(req.user!.id);
    res.status(200).json({ projects });
  } catch (err) {
    next(err);
  }
}

export async function handleGetProject(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const project = await getUserProjectById(req.user!.id, String(req.params.id));
    res.status(200).json({ project });
  } catch (err) {
    next(err);
  }
}

export async function handleCreateProject(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const parsed = createProjectSchema.parse(req.body);
    const project = await createUserProject(req.user!.id, parsed);
    res.status(201).json({ project });
  } catch (err) {
    next(err);
  }
}

export async function handleUpdateProject(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const parsed = updateProjectSchema.parse(req.body);
    const project = await updateUserProject(req.user!.id, String(req.params.id), parsed);
    res.status(200).json({ project });
  } catch (err) {
    next(err);
  }
}

export async function handleDeleteProject(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await deleteUserProject(req.user!.id, String(req.params.id));
    res.status(200).json({ deleted: true });
  } catch (err) {
    next(err);
  }
}

export async function handleClearProjects(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await clearUserProjects(req.user!.id);
    res.status(200).json({ cleared: true });
  } catch (err) {
    next(err);
  }
}
