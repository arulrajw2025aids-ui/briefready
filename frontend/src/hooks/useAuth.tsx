import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  ApiError,
  demoLoginApi,
  fetchCurrentUserApi,
  loginApi,
  registerApi,
} from '../services/api';
import {
  clearAuthStorage,
  loadAuthToken,
  loadStoredUser,
  saveAuthToken,
  saveStoredUser,
} from '../services/storage';
import type { AuthResponse, AuthUser } from '../types/auth';

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isInitializing: boolean;
  login: (email: string, password: string) => Promise<AuthUser>;
  register: (name: string, email: string, password: string) => Promise<AuthUser>;
  loginDemo: () => Promise<AuthUser>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(() => loadAuthToken());
  const [user, setUser] = useState<AuthUser | null>(() => loadStoredUser());
  const [isInitializing, setIsInitializing] = useState<boolean>(() => Boolean(loadAuthToken()));

  const persistSession = useCallback((res: AuthResponse): AuthUser => {
    saveAuthToken(res.token);
    saveStoredUser(res.user);
    setToken(res.token);
    setUser(res.user);
    return res.user;
  }, []);

  const logout = useCallback(() => {
    clearAuthStorage();
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    let active = true;

    async function verifyExistingSession() {
      const storedToken = loadAuthToken();
      if (!storedToken) {
        if (active) setIsInitializing(false);
        return;
      }

      try {
        const verifiedUser = await fetchCurrentUserApi(storedToken);
        if (active) {
          saveStoredUser(verifiedUser);
          setUser(verifiedUser);
        }
      } catch (err) {
        // Clear session only when server explicitly rejects the token (401)
        if (err instanceof ApiError && err.status === 401 && active) {
          clearAuthStorage();
          setToken(null);
          setUser(null);
        }
      } finally {
        if (active) setIsInitializing(false);
      }
    }

    void verifyExistingSession();
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await loginApi(email, password);
      return persistSession(res);
    },
    [persistSession]
  );

  const register = useCallback(
    async (name: string, email: string, password: string) => {
      const res = await registerApi(name, email, password);
      return persistSession(res);
    },
    [persistSession]
  );

  const loginDemo = useCallback(async () => {
    const res = await demoLoginApi();
    return persistSession(res);
  }, [persistSession]);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(token && user),
        isInitializing,
        login,
        register,
        loginDemo,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
