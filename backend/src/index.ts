import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { connectDatabase } from './config/db.js';
import { env, isAiConfigured } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';
import analyzeRoutes from './routes/analyzeRoutes.js';
import authRoutes from './routes/authRoutes.js';
import projectRoutes from './routes/projectRoutes.js';

const app = express();

// Security headers
app.use(helmet());

// CORS policy
app.use(
  cors({
    origin: env.corsOrigin.split(',').map((o) => o.trim()),
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// JSON body limit (allows full structured briefs & checklists while bounding payload size)
app.use(express.json({ limit: '250kb' }));

// Root route for platform health checks
app.get('/', (_req, res) => {
  res.status(200).json({
    service: 'BriefReady API',
    status: 'ok',
    health: '/api/health',
  });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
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

async function startServer() {
  try {
    await connectDatabase();
  } catch (err) {
    console.error(
      '[BriefReady DB] Initial MongoDB Atlas connection failed:',
      err instanceof Error ? err.message : err
    );
  }

  app.listen(env.port, () => {
    console.log(`BriefReady API listening on http://localhost:${env.port}`);
    console.log(
      `AI Status: ${isAiConfigured() ? `Configured (${env.geminiModel})` : 'Missing GEMINI_API_KEY in backend/.env'}`
    );
  });
}

void startServer();
