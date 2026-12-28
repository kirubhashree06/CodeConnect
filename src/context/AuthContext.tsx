import React, { createContext, useContext, useMemo, useCallback, useState } from 'react';
import { UserProfile, UserRole } from '../types';
import { DATA_SCHEMA_VERSION, DEMO_CREDENTIALS, INITIAL_USERS, INITIAL_NOTIFICATIONS } from '../data/mockData';
import { normalizeRole } from '../utils/format';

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
  login: (input: LoginInput) => LoginResult;
  loginAsDemo: (role: UserRole, rememberMe?: boolean) => UserProfile;
  logout: () => void;
  syncCurrentUser: (updated: UserProfile) => void;
}

const SESSION_KEY = 'cc_session_user_id';
const CURRENT_USER_KEY = 'cc_current_user';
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
      window.localStorage.removeItem(SESSION_KEY);
      window.localStorage.removeItem(CURRENT_USER_KEY);
      window.sessionStorage.removeItem(SESSION_KEY);
      window.sessionStorage.removeItem(CURRENT_USER_KEY);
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

function readInitialSessionUser(): UserProfile | null {
  runStorageMigration();
  try {
    const localId = window.localStorage.getItem(SESSION_KEY);
    const sessionId = window.sessionStorage.getItem(SESSION_KEY);
    const activeId = (localId ? JSON.parse(localId) : null) || (sessionId ? JSON.parse(sessionId) : null);

    if (!activeId || typeof activeId !== 'string') {
      return null;
    }

    const users = readStoredUsers();
    const fromDirectory = users.find((u) => u.id === activeId);
    if (fromDirectory && fromDirectory.status === 'active') {
      return { ...fromDirectory, role: normalizeRole(fromDirectory.role) };
    }

    const rawCached =
      window.localStorage.getItem(CURRENT_USER_KEY) ||
      window.sessionStorage.getItem(CURRENT_USER_KEY);
    if (rawCached) {
      const parsed = JSON.parse(rawCached) as UserProfile;
      if (parsed && parsed.id === activeId && parsed.status === 'active') {
        return { ...parsed, role: normalizeRole(parsed.role) };
      }
    }
  } catch {
    return null;
  }
  return null;
}

function persistSession(user: UserProfile, rememberMe: boolean): void {
  try {
    const idJson = JSON.stringify(user.id);
    const userJson = JSON.stringify(user);
    // Clear both storages first to prevent conflicting sessions
    window.localStorage.removeItem(SESSION_KEY);
    window.localStorage.removeItem(CURRENT_USER_KEY);
    window.sessionStorage.removeItem(SESSION_KEY);
    window.sessionStorage.removeItem(CURRENT_USER_KEY);

    if (rememberMe) {
      window.localStorage.setItem(SESSION_KEY, idJson);
      window.localStorage.setItem(CURRENT_USER_KEY, userJson);
    } else {
      window.sessionStorage.setItem(SESSION_KEY, idJson);
      window.sessionStorage.setItem(CURRENT_USER_KEY, userJson);
    }
  } catch {
    // Ignore storage quota errors
  }
}

function clearStoredSession(): void {
  try {
    window.localStorage.removeItem(SESSION_KEY);
    window.localStorage.removeItem(CURRENT_USER_KEY);
    window.sessionStorage.removeItem(SESSION_KEY);
    window.sessionStorage.removeItem(CURRENT_USER_KEY);
  } catch {
    // Ignore
  }
}

const DEMO_PASSWORD_BY_EMAIL: Record<string, string> = {
  [DEMO_CREDENTIALS.ADMIN.email.toLowerCase()]: DEMO_CREDENTIALS.ADMIN.password,
  [DEMO_CREDENTIALS.TEAM_LEADER.email.toLowerCase()]: DEMO_CREDENTIALS.TEAM_LEADER.password,
  [DEMO_CREDENTIALS.DEVELOPER.email.toLowerCase()]: DEMO_CREDENTIALS.DEVELOPER.password,
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => readInitialSessionUser());
  const authReady = true;

  const login = useCallback(({ email, password, expectedRole, rememberMe = true }: LoginInput): LoginResult => {
    const normalizedEmail = email.trim().toLowerCase();
    const trimmedPassword = password.trim();

    if (!normalizedEmail) {
      return { success: false, error: 'Please enter your company email address.' };
    }
    if (!trimmedPassword) {
      return { success: false, error: 'Please enter your password.' };
    }

    const storedUsers = readStoredUsers();
    const matchedUser = storedUsers.find((u) => u.email.toLowerCase() === normalizedEmail);

    if (!matchedUser) {
      return {
        success: false,
        error: 'Invalid email or password. Use the demo credentials shown for this role.',
      };
    }

    const normalizedUserRole = normalizeRole(matchedUser.role);
    const expectedPassword = DEMO_PASSWORD_BY_EMAIL[normalizedEmail];

    if (expectedPassword && trimmedPassword !== expectedPassword) {
      return {
        success: false,
        error: `Incorrect password for ${matchedUser.email}. Please check the demo credentials and try again.`,
      };
    }

    if (expectedRole && normalizedUserRole !== expectedRole) {
      const roleNames: Record<UserRole, string> = {
        ADMIN: 'Admin',
        TEAM_LEADER: 'Team Leader',
        DEVELOPER: 'Developer',
      };
      return {
        success: false,
        error: `This account is registered under ${roleNames[normalizedUserRole]}. Please switch to the ${roleNames[normalizedUserRole]} Login tab.`,
      };
    }

    if (matchedUser.status === 'inactive') {
      return {
        success: false,
        error: 'This account is currently deactivated. Contact your platform administrator.',
      };
    }

    const authenticatedUser: UserProfile = { ...matchedUser, role: normalizedUserRole };
    persistSession(authenticatedUser, rememberMe);
    setCurrentUser(authenticatedUser);

    return {
      success: true,
      user: authenticatedUser,
      role: normalizedUserRole,
    };
  }, []);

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
    persistSession(normalizedTarget, rememberMe);
    setCurrentUser(normalizedTarget);
    return normalizedTarget;
  }, []);

  const logout = useCallback(() => {
    clearStoredSession();
    setCurrentUser(null);
  }, []);

  const syncCurrentUser = useCallback((updated: UserProfile) => {
    setCurrentUser((prev) => {
      if (!prev || prev.id !== updated.id) return prev;
      const next: UserProfile = { ...updated, role: normalizeRole(updated.role) };
      const storedInLocal = Boolean(window.localStorage.getItem(SESSION_KEY));
      persistSession(next, storedInLocal);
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
