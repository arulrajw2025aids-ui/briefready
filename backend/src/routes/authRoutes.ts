import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import {
  handleDemoLogin,
  handleGetMe,
  handleLogin,
  handleRegister,
} from '../controllers/authController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Too many authentication attempts. Please wait a few minutes and try again.',
    code: 'AUTH_RATE_LIMIT',
  },
});

router.post('/register', authRateLimiter, handleRegister);
router.post('/login', authRateLimiter, handleLogin);
router.post('/demo', authRateLimiter, handleDemoLogin);
router.get('/me', requireAuth, handleGetMe);

export default router;
