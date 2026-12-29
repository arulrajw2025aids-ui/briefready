import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env, isAiConfigured } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';
import analyzeRoutes from './routes/analyzeRoutes.js';
import authRoutes from './routes/authRoutes.js';

const app = express();

// Security headers
app.use(helmet());

// CORS policy
app.use(
  cors({
    origin: env.corsOrigin.split(',').map((o) => o.trim()),
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Strict JSON body limit to prevent payload abuse
app.use(express.json({ limit: '50kb' }));

// API routes
app.use('/api/auth', authRoutes);
app.use('/api', analyzeRoutes);

// 404 handler for unknown routes
app.use((_req, res) => {
  res.status(404).json({
    error: 'API endpoint not found.',
    code: 'NOT_FOUND',
  });
});

// Centralized error handler
app.use(errorHandler);

app.listen(env.port, () => {
  console.log(`BriefReady API listening on http://localhost:${env.port}`);
  console.log(
    `AI Status: ${isAiConfigured() ? `Configured (${env.geminiModel})` : 'Missing GEMINI_API_KEY in backend/.env'}`
  );
});
