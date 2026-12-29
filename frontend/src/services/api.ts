import type { AuthResponse, AuthUser } from '../types/auth';
import type {
  AnalysisResult,
  ApiHealthStatus,
  ChecklistItem,
  EditableBrief,
  EditableQuestion,
  SavedProject,
} from '../types/brief';
import { loadAuthToken } from './storage';

const rawApiUrl = (import.meta.env.VITE_API_URL as string | undefined)?.trim() || '';
// Normalize so both https://api.example.com and https://api.example.com/api work cleanly
const API_BASE = rawApiUrl.replace(/\/api\/?$/i, '').replace(/\/+$/, '');

export class ApiError extends Error {
  public readonly status: number;
  public readonly code: string;

  constructor(message: string, status: number, code = 'API_ERROR') {
    super(message);
    this.status = status;
    this.code = code;
  }
}

async function parseErrorResponse(res: Response): Promise<ApiError> {
  try {
    const data = (await res.json()) as { error?: string; code?: string };
    return new ApiError(
      data.error || `Request failed with status ${res.status}`,
      res.status,
      data.code || 'API_ERROR'
    );
  } catch {
    return new ApiError(
      `Request failed with status ${res.status}. Make sure the backend server is running.`,
      res.status,
      'NETWORK_OR_PARSE_ERROR'
    );
  }
}

async function safeFetch(url: string, init?: RequestInit): Promise<Response> {
  try {
    return await fetch(url, init);
  } catch {
    throw new ApiError(
      'Unable to reach the BriefReady backend API. Ensure the backend server is running on port 5000.',
      0,
      'CONNECTION_REFUSED'
    );
  }
}

export async function analyzeProjectRequestApi(projectRequest: string): Promise<AnalysisResult> {
  const token = loadAuthToken();
  const res = await safeFetch(`${API_BASE}/api/analyze`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ projectRequest }),
  });

  if (!res.ok) {
    throw await parseErrorResponse(res);
  }

  return (await res.json()) as AnalysisResult;
}

export async function fetchApiHealth(): Promise<ApiHealthStatus> {
  const res = await safeFetch(`${API_BASE}/api/health`);

  if (!res.ok) {
    throw await parseErrorResponse(res);
  }

  return (await res.json()) as ApiHealthStatus;
}

export async function registerApi(
  name: string,
  email: string,
  password: string
): Promise<AuthResponse> {
  const res = await safeFetch(`${API_BASE}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password }),
  });

  if (!res.ok) {
    throw await parseErrorResponse(res);
  }

  return (await res.json()) as AuthResponse;
}

export async function loginApi(email: string, password: string): Promise<AuthResponse> {
  const res = await safeFetch(`${API_BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  if (!res.ok) {
    throw await parseErrorResponse(res);
  }

  return (await res.json()) as AuthResponse;
}

export async function demoLoginApi(): Promise<AuthResponse> {
  const res = await safeFetch(`${API_BASE}/api/auth/demo`, {
    method: 'POST',
  });

  if (!res.ok) {
    throw await parseErrorResponse(res);
  }

  return (await res.json()) as AuthResponse;
}

export async function fetchCurrentUserApi(token: string): Promise<AuthUser> {
  const res = await safeFetch(`${API_BASE}/api/auth/me`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    throw await parseErrorResponse(res);
  }

  const data = (await res.json()) as { user: AuthUser };
  return data.user;
}

function authHeaders(): Record<string, string> {
  const token = loadAuthToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function fetchProjectsApi(): Promise<SavedProject[]> {
  const res = await safeFetch(`${API_BASE}/api/projects`, {
    headers: authHeaders(),
  });
  if (!res.ok) throw await parseErrorResponse(res);
  const data = (await res.json()) as { projects: SavedProject[] };
  return data.projects;
}

export async function createProjectApi(payload: {
  originalRequest: string;
  analysis: AnalysisResult;
  brief: EditableBrief;
  checklist: ChecklistItem[];
  questions: EditableQuestion[];
}): Promise<SavedProject> {
  const res = await safeFetch(`${API_BASE}/api/projects`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders(),
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw await parseErrorResponse(res);
  const data = (await res.json()) as { project: SavedProject };
  return data.project;
}

export async function updateProjectApi(
  id: string,
  updates: {
    brief?: EditableBrief;
    checklist?: ChecklistItem[];
    questions?: EditableQuestion[];
  }
): Promise<SavedProject> {
  const res = await safeFetch(`${API_BASE}/api/projects/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders(),
    },
    body: JSON.stringify(updates),
  });
  if (!res.ok) throw await parseErrorResponse(res);
  const data = (await res.json()) as { project: SavedProject };
  return data.project;
}

export async function deleteProjectApi(id: string): Promise<void> {
  const res = await safeFetch(`${API_BASE}/api/projects/${id}`, {
    method: 'DELETE',
    headers: authHeaders(),
  });
  if (!res.ok) throw await parseErrorResponse(res);
}

export async function clearProjectsApi(): Promise<void> {
  const res = await safeFetch(`${API_BASE}/api/projects`, {
    method: 'DELETE',
    headers: authHeaders(),
  });
  if (!res.ok) throw await parseErrorResponse(res);
}
