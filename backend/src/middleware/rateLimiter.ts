import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';

export const analyzeRateLimiter = rateLimit({
  windowMs: env.rateLimitWindowMs,
  max: env.rateLimitMaxRequests,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Too many analysis requests from this IP. Please wait a few minutes before trying again.',
    code: 'RATE_LIMIT_EXCEEDED',
  },
});
