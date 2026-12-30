import React, { createContext, useContext, useEffect, useMemo, useCallback, useState } from 'react';
import { UserProfile, UserRole } from '../types';
import { DATA_SCHEMA_VERSION, DEMO_CREDENTIALS, INITIAL_USERS, INITIAL_NOTIFICATIONS } from '../data/mockData';
import { normalizeRole } from '../utils/format';
import { ApiError } from '../services/apiClient';
import {
  CURRENT_USER_KEY,
  SESSION_KEY,
  clearStoredSession,
  configureApiAuthHandlers,
  fetchCurrentUser,
  getAuthErrorMessage,
  getStoredAccessToken,
  getStoredRefreshToken,
  isPersistentSession,
  loginWithBackend,
  logoutFromBackend,
  persistAuthSession,
  persistSessionUser,
} from '../services/authService';

interface LoginInput {
  email: string;
  password: string;
  expectedRole?: UserRole;
  rememberMe?: boolean;
}

interface LoginResult {
  success: boolean;
  user?: UserProfile;
  role?: UserRole;
  error?: string;
}

interface AuthContextValue {
  currentUser: UserProfile | null;
  isAuthenticated: boolean;
  authReady: boolean;
  login: (input: LoginInput) => Promise<LoginResult>;
  loginAsDemo: (role: UserRole, rememberMe?: boolean) => UserProfile;
  logout: () => Promise<void>;
  syncCurrentUser: (updated: UserProfile) => void;
}

const USERS_KEY = 'cc_users';
const SCHEMA_VERSION_KEY = 'cc_schema_version';

const AuthContext = createContext<AuthContextValue | null>(null);

function runStorageMigration(): void {
  try {
    const existingVersion = window.localStorage.getItem(SCHEMA_VERSION_KEY);
    if (existingVersion !== DATA_SCHEMA_VERSION) {
      // Refresh primary seeded accounts and notifications while preserving user-created content
      window.localStorage.setItem(USERS_KEY, JSON.stringify(INITIAL_USERS));
      window.localStorage.setItem('cc_notifications', JSON.stringify(INITIAL_NOTIFICATIONS));
      window.localStorage.setItem('cc_theme', JSON.stringify('light'));
      clearStoredSession();
      window.localStorage.setItem(SCHEMA_VERSION_KEY, DATA_SCHEMA_VERSION);
    }
  } catch {
    // Ignore storage errors in restricted environments
  }
}

function readStoredUsers(): UserProfile[] {
  try {
    const raw = window.localStorage.getItem(USERS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as UserProfile[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map((u) => ({ ...u, role: normalizeRole(u.role) }));
      }
    }
  } catch {
    // Fall back to initial users
  }
  return INITIAL_USERS;
}

function readInitialCachedUser(): UserProfile | null {
  runStorageMigration();
  const hasToken = Boolean(getStoredAccessToken() || getStoredRefreshToken());
  if (!hasToken) {
    return null;
  }
  try {
    const localId = window.localStorage.getItem(SESSION_KEY);
    const sessionId = window.sessionStorage.getItem(SESSION_KEY);
    const activeId = (localId ? JSON.parse(localId) : null) || (sessionId ? JSON.parse(sessionId) : null);

    const rawCached =
      window.localStorage.getItem(CURRENT_USER_KEY) ||
      window.sessionStorage.getItem(CURRENT_USER_KEY);
    if (rawCached) {
      const parsed = JSON.parse(rawCached) as UserProfile;
      if (parsed && (!activeId || parsed.id === activeId) && parsed.status === 'active') {
        return { ...parsed, role: normalizeRole(parsed.role) };
      }
    }
  } catch {
    return null;
  }
  return null;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => readInitialCachedUser());
  const [authReady, setAuthReady] = useState<boolean>(() => {
    return !(getStoredAccessToken() || getStoredRefreshToken());
  });

  useEffect(() => {
    const cleanup = configureApiAuthHandlers({
      onRefreshed: (result) => {
        setCurrentUser({ ...result.user, role: normalizeRole(result.user.role) });
      },
      onSessionExpired: () => {
        setCurrentUser(null);
      },
    });
    return cleanup;
  }, []);

  useEffect(() => {
    const hasToken = Boolean(getStoredAccessToken() || getStoredRefreshToken());
    if (!hasToken) {
      setAuthReady(true);
      return;
    }

    let cancelled = false;
    const persistent = isPersistentSession();

    fetchCurrentUser()
      .then((user) => {
        if (cancelled) return;
        const normalized: UserProfile = { ...user, role: normalizeRole(user.role) };
        if (normalized.status !== 'active') {
          clearStoredSession();
          setCurrentUser(null);
          return;
        }
        persistSessionUser(normalized, persistent);
        setCurrentUser(normalized);
      })
      .catch((err) => {
        if (cancelled) return;
        if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
          clearStoredSession();
          setCurrentUser(null);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setAuthReady(true);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(
    async ({ email, password, expectedRole, rememberMe = true }: LoginInput): Promise<LoginResult> => {
      const normalizedEmail = email.trim().toLowerCase();
      const trimmedPassword = password.trim();

      if (!normalizedEmail) {
        return { success: false, error: 'Please enter your company email address.' };
      }
      if (!trimmedPassword) {
        return { success: false, error: 'Please enter your password.' };
      }

      try {
        const result = await loginWithBackend({
          email: normalizedEmail,
          password: trimmedPassword,
          expectedRole,
        });
        const authenticatedUser: UserProfile = {
          ...result.user,
          role: normalizeRole(result.user.role),
        };
        persistAuthSession(authenticatedUser, result.tokens, rememberMe);
        setCurrentUser(authenticatedUser);

        return {
          success: true,
          user: authenticatedUser,
          role: authenticatedUser.role,
        };
      } catch (err) {
        return {
          success: false,
          error: getAuthErrorMessage(err),
        };
      }
    },
    []
  );

  // Kept for existing AppShell role-switcher UI compatibility (no backend passwordless switch endpoint).
  const loginAsDemo = useCallback((role: UserRole, rememberMe = true): UserProfile => {
    const normalized = normalizeRole(role);
    const storedUsers = readStoredUsers();
    const emailMap: Record<UserRole, string> = {
      ADMIN: DEMO_CREDENTIALS.ADMIN.email,
      TEAM_LEADER: DEMO_CREDENTIALS.TEAM_LEADER.email,
      DEVELOPER: DEMO_CREDENTIALS.DEVELOPER.email,
    };

    const target =
      storedUsers.find((u) => u.email.toLowerCase() === emailMap[normalized].toLowerCase()) ||
      INITIAL_USERS.find((u) => u.role === normalized) ||
      INITIAL_USERS[0];

    const normalizedTarget: UserProfile = { ...target, role: normalizeRole(target.role) };
    persistSessionUser(normalizedTarget, rememberMe);
    setCurrentUser(normalizedTarget);
    return normalizedTarget;
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutFromBackend();
    } catch {
      // Always clear local session even if backend token is already expired or server is unreachable
    } finally {
      clearStoredSession();
      setCurrentUser(null);
    }
  }, []);

  const syncCurrentUser = useCallback((updated: UserProfile) => {
    setCurrentUser((prev) => {
      if (!prev || prev.id !== updated.id) return prev;
      const next: UserProfile = { ...updated, role: normalizeRole(updated.role) };
      persistSessionUser(next, isPersistentSession());
      return next;
    });
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      currentUser,
      isAuthenticated: Boolean(currentUser),
      authReady,
      login,
      loginAsDemo,
      logout,
      syncCurrentUser,
    }),
    [currentUser, authReady, login, loginAsDemo, logout, syncCurrentUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
