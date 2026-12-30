import { UserProfile, UserRole } from '../types';
import {
  ApiError,
  apiClient,
  setAccessTokenProvider,
  setTokenRefreshHandler,
} from './apiClient';
import { BackendUserDto, mapUser } from './mappers';

export interface BackendAuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresInMs: number;
  user: BackendUserDto;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresInMs: number;
}

export interface LoginRequestPayload {
  email: string;
  password: string;
  expectedRole?: UserRole;
}

export interface AuthResult {
  tokens: AuthTokens;
  user: UserProfile;
}

export const SESSION_KEY = 'cc_session_user_id';
export const CURRENT_USER_KEY = 'cc_current_user';
export const ACCESS_TOKEN_KEY = 'cc_access_token';
export const REFRESH_TOKEN_KEY = 'cc_refresh_token';

function getStorage(persistent: boolean): Storage | null {
  try {
    return persistent ? window.localStorage : window.sessionStorage;
  } catch {
    return null;
  }
}

export function getStoredAccessToken(): string | null {
  try {
    return (
      window.localStorage.getItem(ACCESS_TOKEN_KEY) ??
      window.sessionStorage.getItem(ACCESS_TOKEN_KEY)
    );
  } catch {
    return null;
  }
}

export function getStoredRefreshToken(): string | null {
  try {
    return (
      window.localStorage.getItem(REFRESH_TOKEN_KEY) ??
      window.sessionStorage.getItem(REFRESH_TOKEN_KEY)
    );
  } catch {
    return null;
  }
}

export function isPersistentSession(): boolean {
  try {
    return Boolean(
      window.localStorage.getItem(ACCESS_TOKEN_KEY) ||
        window.localStorage.getItem(REFRESH_TOKEN_KEY) ||
        window.localStorage.getItem(SESSION_KEY)
    );
  } catch {
    return false;
  }
}

export function clearStoredSession(): void {
  try {
    window.localStorage.removeItem(SESSION_KEY);
    window.localStorage.removeItem(CURRENT_USER_KEY);
    window.localStorage.removeItem(ACCESS_TOKEN_KEY);
    window.localStorage.removeItem(REFRESH_TOKEN_KEY);
    window.sessionStorage.removeItem(SESSION_KEY);
    window.sessionStorage.removeItem(CURRENT_USER_KEY);
    window.sessionStorage.removeItem(ACCESS_TOKEN_KEY);
    window.sessionStorage.removeItem(REFRESH_TOKEN_KEY);
  } catch {
    // Ignore storage errors in restricted environments
  }
}

export function persistAuthTokens(tokens: AuthTokens, rememberMe: boolean): void {
  try {
    const target = getStorage(rememberMe);
    const other = getStorage(!rememberMe);
    other?.removeItem(ACCESS_TOKEN_KEY);
    other?.removeItem(REFRESH_TOKEN_KEY);
    target?.setItem(ACCESS_TOKEN_KEY, tokens.accessToken);
    target?.setItem(REFRESH_TOKEN_KEY, tokens.refreshToken);
  } catch {
    // Ignore storage quota errors
  }
}

export function persistSessionUser(user: UserProfile, rememberMe: boolean): void {
  try {
    const idJson = JSON.stringify(user.id);
    const userJson = JSON.stringify(user);
    const target = getStorage(rememberMe);
    const other = getStorage(!rememberMe);
    other?.removeItem(SESSION_KEY);
    other?.removeItem(CURRENT_USER_KEY);
    target?.setItem(SESSION_KEY, idJson);
    target?.setItem(CURRENT_USER_KEY, userJson);
  } catch {
    // Ignore storage quota errors
  }
}

export function persistAuthSession(
  user: UserProfile,
  tokens: AuthTokens,
  rememberMe: boolean
): void {
  clearStoredSession();
  persistAuthTokens(tokens, rememberMe);
  persistSessionUser(user, rememberMe);
}

function mapAuthResponse(response: BackendAuthResponse): AuthResult {
  return {
    tokens: {
      accessToken: response.accessToken,
      refreshToken: response.refreshToken,
      tokenType: response.tokenType,
      expiresInMs: response.expiresInMs,
    },
    user: mapUser(response.user),
  };
}

export async function loginWithBackend(
  payload: LoginRequestPayload
): Promise<AuthResult> {
  const body: LoginRequestPayload = {
    email: payload.email.trim().toLowerCase(),
    password: payload.password,
  };
  if (payload.expectedRole) {
    body.expectedRole = payload.expectedRole;
  }
  const response = await apiClient.post<BackendAuthResponse>('/api/auth/login', body, {
    skipAuth: true,
  });
  return mapAuthResponse(response);
}

export async function refreshWithBackend(refreshToken: string): Promise<AuthResult> {
  const response = await apiClient.post<BackendAuthResponse>(
    '/api/auth/refresh',
    { refreshToken },
    { skipAuth: true }
  );
  return mapAuthResponse(response);
}

export async function fetchCurrentUser(): Promise<UserProfile> {
  const dto = await apiClient.get<BackendUserDto>('/api/auth/me');
  return mapUser(dto);
}

export async function logoutFromBackend(): Promise<void> {
  const token = getStoredAccessToken();
  if (!token) {
    return;
  }
  await apiClient.post<void>('/api/auth/logout');
}

export function getAuthErrorMessage(err: unknown): string {
  if (err instanceof ApiError) {
    if (err.isNetworkError) {
      return 'Unable to reach the CodeConnect server. Please verify the backend is running and try again.';
    }
    if (err.fieldErrors && Object.keys(err.fieldErrors).length > 0) {
      const first = Object.values(err.fieldErrors)[0];
      if (first) return first;
    }
    return err.message || 'Authentication failed. Please try again.';
  }
  if (err instanceof Error && err.message) {
    return err.message;
  }
  return 'Unable to sign in. Please verify your credentials.';
}

let inFlightRefresh: Promise<string | null> | null = null;

export function configureApiAuthHandlers(options: {
  onRefreshed?: (result: AuthResult) => void;
  onSessionExpired?: () => void;
}): () => void {
  setAccessTokenProvider(() => getStoredAccessToken());

  setTokenRefreshHandler(async () => {
    const refreshToken = getStoredRefreshToken();
    if (!refreshToken) {
      return null;
    }

    if (!inFlightRefresh) {
      const rememberMe = isPersistentSession();
      inFlightRefresh = refreshWithBackend(refreshToken)
        .then((result) => {
          persistAuthSession(result.user, result.tokens, rememberMe);
          options.onRefreshed?.(result);
          return result.tokens.accessToken;
        })
        .catch(() => {
          clearStoredSession();
          options.onSessionExpired?.();
          return null;
        })
        .finally(() => {
          inFlightRefresh = null;
        });
    }

    return inFlightRefresh;
  });

  return () => {
    setAccessTokenProvider(() => null);
    setTokenRefreshHandler(null);
  };
}
