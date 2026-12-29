import dns from 'node:dns';
import mongoose from 'mongoose';
import { AppError } from '../middleware/errorHandler.js';
import { env, isDbConfigured } from './env.js';

let connectionPromise: Promise<typeof mongoose> | null = null;

function ensureSrvDnsResolution(): void {
  if (!env.mongodbUri.startsWith('mongodb+srv://')) return;
  const servers = dns.getServers();
  const onlyLoopback =
    servers.length === 0 ||
    servers.every((s) => s === '127.0.0.1' || s === '::1' || s.startsWith('127.'));
  if (onlyLoopback) {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
  }
}

export function isDbConnected(): boolean {
  return mongoose.connection.readyState === 1;
}

export async function connectDatabase(): Promise<void> {
  if (!isDbConfigured()) {
    console.warn(
      'Database Status: Missing MONGODB_URI in backend/.env. Auth and project storage require a MongoDB Atlas URI.'
    );
    return;
  }

  if (isDbConnected()) return;

  ensureSrvDnsResolution();

  if (!connectionPromise) {
    connectionPromise = mongoose
      .connect(env.mongodbUri, {
        dbName: env.mongodbDbName,
        serverSelectionTimeoutMS: 8000,
      })
      .catch((err) => {
        connectionPromise = null;
        throw err;
      });
  }

  await connectionPromise;
  console.log(`Connected to MongoDB Atlas (database: ${env.mongodbDbName})`);
}

export async function assertDbReady(): Promise<void> {
  if (!isDbConfigured()) {
    throw new AppError(
      'MongoDB Atlas is not configured on the server. Add MONGODB_URI to backend/.env and restart the backend.',
      503,
      'DB_NOT_CONFIGURED'
    );
  }

  if (!isDbConnected()) {
    try {
      await connectDatabase();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to connect to MongoDB Atlas.';
      throw new AppError(
        `MongoDB Atlas connection failed: ${msg}`,
        503,
        'DB_CONNECTION_ERROR'
      );
    }
  }
}
