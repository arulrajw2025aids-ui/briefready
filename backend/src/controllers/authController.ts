import type { NextFunction, Request, Response } from 'express';
import type { AuthenticatedRequest } from '../middleware/authMiddleware.js';
import { loginSchema, registerSchema } from '../schemas/authSchema.js';
import {
  loginOrCreateDemoUser,
  loginUser,
  registerUser,
} from '../services/authService.js';

export async function handleRegister(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const parsed = registerSchema.parse(req.body);
    const result = await registerUser(parsed.name, parsed.email, parsed.password);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

export async function handleLogin(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const parsed = loginSchema.parse(req.body);
    const result = await loginUser(parsed.email, parsed.password);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

export async function handleDemoLogin(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await loginOrCreateDemoUser();
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

export function handleGetMe(req: AuthenticatedRequest, res: Response): void {
  res.status(200).json({ user: req.user });
}
