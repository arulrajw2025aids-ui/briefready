import { Router } from 'express';
import { handleAnalyzeRequest, handleHealthCheck } from '../controllers/analyzeController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { analyzeRateLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.get('/health', handleHealthCheck);
router.post('/analyze', requireAuth, analyzeRateLimiter, handleAnalyzeRequest);

export default router;
