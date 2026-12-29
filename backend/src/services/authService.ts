import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { env } from '../config/env.js';
import { AppError } from '../middleware/errorHandler.js';
import type {
  AuthResponse,
  AuthTokenPayload,
  PublicUser,
  UserRecord,
} from '../types/auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '../../data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');

let writeQueue: Promise<void> = Promise.resolve();

function toPublicUser(user: UserRecord): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
  };
}

function hashPassword(password: string, salt?: string): { hash: string; salt: string } {
  const effectiveSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, effectiveSalt, 64).toString('hex');
  return { hash: derived, salt: effectiveSalt };
}

function verifyPassword(password: string, expectedHash: string, salt: string): boolean {
  const { hash } = hashPassword(password, salt);
  const a = Buffer.from(hash, 'hex');
  const b = Buffer.from(expectedHash, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function base64UrlEncode(input: string | Buffer): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function base64UrlDecode(input: string): string {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((input.length + 3) % 4);
  return Buffer.from(padded, 'base64').toString('utf8');
}

export function signAuthToken(user: PublicUser): string {
  const now = Math.floor(Date.now() / 1000);
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload: AuthTokenPayload = {
    sub: user.id,
    email: user.email,
    name: user.name,
    iat: now,
    exp: now + env.tokenTtlSeconds,
  };
  const encodedPayload = base64UrlEncode(JSON.stringify(payload));
  const signingInput = `${header}.${encodedPayload}`;
  const signature = base64UrlEncode(
    crypto.createHmac('sha256', env.authSecret).update(signingInput).digest()
  );
  return `${signingInput}.${signature}`;
}

export function verifyAuthToken(token: string): AuthTokenPayload {
  const parts = token.split('.');
  if (parts.length !== 3) {
    throw new AppError('Invalid authentication token.', 401, 'INVALID_TOKEN');
  }

  const [header, encodedPayload, signature] = parts;
  const signingInput = `${header}.${encodedPayload}`;
  const expectedSig = base64UrlEncode(
    crypto.createHmac('sha256', env.authSecret).update(signingInput).digest()
  );

  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    throw new AppError('Invalid authentication signature.', 401, 'INVALID_TOKEN');
  }

  let payload: AuthTokenPayload;
  try {
    payload = JSON.parse(base64UrlDecode(encodedPayload)) as AuthTokenPayload;
  } catch {
    throw new AppError('Malformed authentication token.', 401, 'INVALID_TOKEN');
  }

  const now = Math.floor(Date.now() / 1000);
  if (!payload.sub || !payload.exp || payload.exp < now) {
    throw new AppError('Session expired. Please sign in again.', 401, 'TOKEN_EXPIRED');
  }

  return payload;
}

async function readUsers(): Promise<UserRecord[]> {
  try {
    const raw = await fs.readFile(USERS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as UserRecord[]) : [];
  } catch (err: unknown) {
    if ((err as NodeJS.ErrnoException).code === 'ENOENT') {
      return [];
    }
    throw err;
  }
}

async function writeUsers(users: UserRecord[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tempFile = `${USERS_FILE}.tmp`;
  await fs.writeFile(tempFile, JSON.stringify(users, null, 2), 'utf8');
  await fs.rename(tempFile, USERS_FILE);
}

function enqueueStoreMutation<T>(fn: () => Promise<T>): Promise<T> {
  const next = writeQueue.then(fn, fn);
  writeQueue = next.then(
    () => undefined,
    () => undefined
  );
  return next;
}

export async function registerUser(
  name: string,
  email: string,
  password: string
): Promise<AuthResponse> {
  return enqueueStoreMutation(async () => {
    const users = await readUsers();
    const normalizedEmail = email.trim().toLowerCase();
    if (users.some((u) => u.email === normalizedEmail)) {
      throw new AppError(
        'An account with this email already exists. Please sign in instead.',
        409,
        'EMAIL_ALREADY_EXISTS'
      );
    }

    const { hash, salt } = hashPassword(password);
    const record: UserRecord = {
      id: crypto.randomUUID(),
      name: name.trim(),
      email: normalizedEmail,
      passwordHash: hash,
      passwordSalt: salt,
      createdAt: new Date().toISOString(),
    };

    users.push(record);
    await writeUsers(users);

    const user = toPublicUser(record);
    return {
      token: signAuthToken(user),
      user,
    };
  });
}

export async function loginUser(email: string, password: string): Promise<AuthResponse> {
  const users = await readUsers();
  const normalizedEmail = email.trim().toLowerCase();
  const existing = users.find((u) => u.email === normalizedEmail);

  if (!existing || !verifyPassword(password, existing.passwordHash, existing.passwordSalt)) {
    throw new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS');
  }

  const user = toPublicUser(existing);
  return {
    token: signAuthToken(user),
    user,
  };
}

export async function loginOrCreateDemoUser(): Promise<AuthResponse> {
  return enqueueStoreMutation(async () => {
    const demoEmail = 'demo@briefready.app';
    const users = await readUsers();
    let existing = users.find((u) => u.email === demoEmail);

    if (!existing) {
      const { hash, salt } = hashPassword(crypto.randomBytes(24).toString('hex'));
      existing = {
        id: crypto.randomUUID(),
        name: 'Demo Workspace',
        email: demoEmail,
        passwordHash: hash,
        passwordSalt: salt,
        createdAt: new Date().toISOString(),
      };
      users.push(existing);
      await writeUsers(users);
    }

    const user = toPublicUser(existing);
    return {
      token: signAuthToken(user),
      user,
    };
  });
}

export async function getUserById(id: string): Promise<PublicUser | null> {
  const users = await readUsers();
  const found = users.find((u) => u.id === id);
  return found ? toPublicUser(found) : null;
}
