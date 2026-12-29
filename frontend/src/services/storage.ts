import type { AuthUser } from '../types/auth';
import type { AppSettings, SavedProject } from '../types/brief';

const PROJECTS_STORAGE_PREFIX = 'briefready_saved_projects_v1';
const SETTINGS_STORAGE_KEY = 'briefready_settings_v1';
const AUTH_TOKEN_KEY = 'briefready_auth_token_v1';
const AUTH_USER_KEY = 'briefready_auth_user_v1';

function getProjectsKey(userId?: string): string {
  return userId ? `${PROJECTS_STORAGE_PREFIX}_${userId}` : PROJECTS_STORAGE_PREFIX;
}

export function loadSavedProjects(userId?: string): SavedProject[] {
  try {
    const raw = localStorage.getItem(getProjectsKey(userId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SavedProject[]) : [];
  } catch {
    return [];
  }
}

export function saveProjectsToStorage(projects: SavedProject[], userId?: string): void {
  try {
    localStorage.setItem(getProjectsKey(userId), JSON.stringify(projects));
  } catch (err) {
    console.error('Failed to persist projects to localStorage:', err);
  }
}

export function clearProjectsFromStorage(userId?: string): void {
  try {
    localStorage.removeItem(getProjectsKey(userId));
  } catch (err) {
    console.error('Failed to clear projects from localStorage:', err);
  }
}

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return { theme: 'clean-light' };
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    if (
      parsed.theme === 'clean-light' ||
      parsed.theme === 'warm-paper' ||
      parsed.theme === 'cool-slate'
    ) {
      return { theme: parsed.theme };
    }
    return { theme: 'clean-light' };
  } catch {
    return { theme: 'clean-light' };
  }
}

export function saveSettingsToStorage(settings: AppSettings): void {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch (err) {
    console.error('Failed to save settings:', err);
  }
}

export function loadAuthToken(): string | null {
  try {
    return localStorage.getItem(AUTH_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function saveAuthToken(token: string): void {
  try {
    localStorage.setItem(AUTH_TOKEN_KEY, token);
  } catch (err) {
    console.error('Failed to save auth token:', err);
  }
}

export function loadStoredUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(AUTH_USER_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

export function saveStoredUser(user: AuthUser): void {
  try {
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
  } catch (err) {
    console.error('Failed to save user profile:', err);
  }
}

export function clearAuthStorage(): void {
  try {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(AUTH_USER_KEY);
  } catch (err) {
    console.error('Failed to clear auth storage:', err);
  }
}
