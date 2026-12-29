import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from backend root
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  geminiApiKey: (process.env.GEMINI_API_KEY || '').trim(),
  geminiModel: (process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite').trim(),
  corsOrigin: (process.env.CORS_ORIGIN || 'http://localhost:5173').trim(),
  rateLimitWindowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  rateLimitMaxRequests: Number(process.env.RATE_LIMIT_MAX_REQUESTS) || 30,
  authSecret:
    (process.env.AUTH_SECRET || '').trim() || 'dev-briefready-local-auth-secret-change-me',
  tokenTtlSeconds: Number(process.env.AUTH_TOKEN_TTL_SECONDS) || 60 * 60 * 24 * 7,
  mongodbUri: (process.env.MONGODB_URI || '').trim(),
  mongodbDbName: (process.env.MONGODB_DB_NAME || 'briefready').trim(),
};

export function isAiConfigured(): boolean {
  return (
    env.geminiApiKey.length > 0 &&
    env.geminiApiKey !== 'your_gemini_api_key_here'
  );
}

export function isDbConfigured(): boolean {
  return (
    env.mongodbUri.length > 0 &&
    !env.mongodbUri.includes('your_mongodb_atlas_uri_here') &&
    (env.mongodbUri.startsWith('mongodb://') || env.mongodbUri.startsWith('mongodb+srv://'))
  );
}
