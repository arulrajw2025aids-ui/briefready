import type { NextFunction, Request, Response } from 'express';
import { isDbConnected } from '../config/db.js';
import { env, isAiConfigured, isDbConfigured } from '../config/env.js';
import { analyzeRequestSchema } from '../schemas/analysisSchema.js';
import { analyzeProjectRequest } from '../services/geminiService.js';

export async function handleAnalyzeRequest(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const parsed = analyzeRequestSchema.parse(req.body);
    const analysis = await analyzeProjectRequest(parsed.projectRequest);
    res.status(200).json(analysis);
  } catch (err) {
    next(err);
  }
}

export function handleHealthCheck(_req: Request, res: Response): void {
  res.status(200).json({
    status: 'ok',
    service: 'BriefReady API',
    provider: 'Google Gemini',
    model: env.geminiModel,
    aiConfigured: isAiConfigured(),
    database: {
      provider: 'MongoDB Atlas',
      configured: isDbConfigured(),
      connected: isDbConnected(),
    },
    rateLimit: {
      windowMs: env.rateLimitWindowMs,
      maxRequests: env.rateLimitMaxRequests,
    },
    timestamp: new Date().toISOString(),
  });
}
