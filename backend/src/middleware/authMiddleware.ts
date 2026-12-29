import type { NextFunction, Request, Response } from 'express';
import { getUserById, verifyAuthToken } from '../services/authService.js';
import type { PublicUser } from '../types/auth.js';
import { AppError } from './errorHandler.js';

export interface AuthenticatedRequest extends Request {
  user?: PublicUser;
}

export async function requireAuth(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError(
        'Authentication required. Please sign in to continue.',
        401,
        'UNAUTHORIZED'
      );
    }

    const token = authHeader.slice('Bearer '.length).trim();
    if (!token) {
      throw new AppError('Authentication token is missing.', 401, 'UNAUTHORIZED');
    }

    const payload = verifyAuthToken(token);
    const user = await getUserById(payload.sub);
    if (!user) {
      throw new AppError(
        'User account no longer exists. Please sign in again.',
        401,
        'USER_NOT_FOUND'
      );
    }

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}
