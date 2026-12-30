import { beforeEach, afterEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ApiError } from './apiClient';
import {
  ACCESS_TOKEN_KEY,
  CURRENT_USER_KEY,
  REFRESH_TOKEN_KEY,
  SESSION_KEY,
  clearStoredSession,
  configureApiAuthHandlers,
  fetchCurrentUser,
  getAuthErrorMessage,
  getStoredAccessToken,
  getStoredRefreshToken,
  loginWithBackend,
  logoutFromBackend,
  persistAuthSession,
} from './authService';
import type { BackendUserDto } from './mappers';

class MemoryStorage implements Storage {
  private map = new Map<string, string>();
  get length(): number {
    return this.map.size;
  }
  clear(): void {
    this.map.clear();
  }
  getItem(key: string): string | null {
    return this.map.has(key) ? this.map.get(key)! : null;
  }
  key(index: number): string | null {
    return Array.from(this.map.keys())[index] ?? null;
  }
  removeItem(key: string): void {
    this.map.delete(key);
  }
  setItem(key: string, value: string): void {
    this.map.set(key, String(value));
  }
}

const sampleBackendUser: BackendUserDto = {
  id: 42,
  employeeId: 'EMP-042',
  name: 'Test Developer',
  email: 'dev@example.com',
  role: 'DEVELOPER',
  department: 'Engineering',
  team: 'Core Platform',
  designation: 'Software Engineer',
  skills: ['TypeScript', 'Java'],
  joinedDate: '2025-01-15',
  status: 'ACTIVE',
  bio: 'Building CodeConnect',
  location: 'Chennai',
};

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

let originalFetch: typeof globalThis.fetch;
let originalWindow: (Window & typeof globalThis) | undefined;
let cleanupAuth: (() => void) | null = null;
let localStorageMock: MemoryStorage;
let sessionStorageMock: MemoryStorage;

describe('authService', () => {
  beforeEach(() => {
    originalFetch = globalThis.fetch;
    originalWindow = globalThis.window;
    localStorageMock = new MemoryStorage();
    sessionStorageMock = new MemoryStorage();
    (globalThis as unknown as { window: { localStorage: Storage; sessionStorage: Storage } }).window = {
      localStorage: localStorageMock,
      sessionStorage: sessionStorageMock,
    };
    cleanupAuth = configureApiAuthHandlers({});
  });

  afterEach(() => {
    cleanupAuth?.();
    cleanupAuth = null;
    globalThis.fetch = originalFetch;
    if (originalWindow === undefined) {
      delete (globalThis as { window?: Window }).window;
    } else {
      (globalThis as { window?: Window }).window = originalWindow;
    }
  });

  it('logs in via POST /api/auth/login without Bearer header and maps DTO', async () => {
    let capturedUrl = '';
    let capturedMethod = '';
    let capturedAuth: string | null = null;
    let capturedBody: Record<string, unknown> = {};

    globalThis.fetch = async (input, init) => {
      capturedUrl = String(input);
      capturedMethod = init?.method ?? '';
      capturedAuth = new Headers(init?.headers).get('Authorization');
      capturedBody = JSON.parse(String(init?.body));
      return jsonResponse({
        accessToken: 'access-1',
        refreshToken: 'refresh-1',
        tokenType: 'Bearer',
        expiresInMs: 900000,
        user: sampleBackendUser,
      });
    };

    const result = await loginWithBackend({
      email: '  DEV@Example.com ',
      password: 'secret-value',
      expectedRole: 'DEVELOPER',
    });

    assert.ok(capturedUrl.endsWith('/api/auth/login'));
    assert.equal(capturedMethod, 'POST');
    assert.equal(capturedAuth, null);
    assert.deepEqual(capturedBody, {
      email: 'dev@example.com',
      password: 'secret-value',
      expectedRole: 'DEVELOPER',
    });
    assert.equal(result.tokens.accessToken, 'access-1');
    assert.equal(result.tokens.refreshToken, 'refresh-1');
    assert.equal(result.user.id, '42');
    assert.equal(result.user.status, 'active');
    assert.equal(result.user.role, 'DEVELOPER');
  });

  it('propagates ApiError on failed login and formats user-friendly messages', async () => {
    globalThis.fetch = async () =>
      jsonResponse(
        {
          status: 401,
          error: 'Unauthorized',
          message: 'Invalid email or password.',
          path: '/api/auth/login',
        },
        401
      );

    await assert.rejects(
      () => loginWithBackend({ email: 'dev@example.com', password: 'wrong' }),
      (err: unknown) => {
        assert.ok(err instanceof ApiError);
        assert.equal(err.status, 401);
        assert.equal(getAuthErrorMessage(err), 'Invalid email or password.');
        return true;
      }
    );
  });

  it('formats network errors clearly', () => {
    const netErr = new ApiError(
      { status: 0, error: 'Network Error', message: 'Failed to fetch' },
      true
    );
    assert.match(getAuthErrorMessage(netErr), /Unable to reach the CodeConnect server/i);
  });

  it('persists session in localStorage or sessionStorage and clears both on clearStoredSession', () => {
    const mappedUser = {
      id: '42',
      employeeId: 'EMP-042',
      name: 'Test Developer',
      email: 'dev@example.com',
      role: 'DEVELOPER' as const,
      department: 'Engineering',
      team: 'Core Platform',
      designation: 'Software Engineer',
      avatarTint: 'bg-blue-600 text-white',
      skills: ['TypeScript'],
      joinedDate: '2025-01-15',
      status: 'active' as const,
      bio: '',
      location: '',
    };
    const tokens = {
      accessToken: 'acc',
      refreshToken: 'ref',
      tokenType: 'Bearer',
      expiresInMs: 900000,
    };

    persistAuthSession(mappedUser, tokens, true);
    assert.equal(localStorageMock.getItem(ACCESS_TOKEN_KEY), 'acc');
    assert.equal(sessionStorageMock.getItem(ACCESS_TOKEN_KEY), null);
    assert.equal(getStoredAccessToken(), 'acc');
    assert.equal(getStoredRefreshToken(), 'ref');

    persistAuthSession(mappedUser, tokens, false);
    assert.equal(localStorageMock.getItem(ACCESS_TOKEN_KEY), null);
    assert.equal(sessionStorageMock.getItem(ACCESS_TOKEN_KEY), 'acc');
    assert.equal(localStorageMock.getItem(SESSION_KEY), null);
    assert.equal(sessionStorageMock.getItem(CURRENT_USER_KEY) !== null, true);

    clearStoredSession();
    assert.equal(getStoredAccessToken(), null);
    assert.equal(getStoredRefreshToken(), null);
    assert.equal(sessionStorageMock.getItem(SESSION_KEY), null);
  });

  it('calls POST /api/auth/logout with Bearer token and skips request when no token exists', async () => {
    let calls = 0;
    let authHeader: string | null = null;
    globalThis.fetch = async (_input, init) => {
      calls += 1;
      authHeader = new Headers(init?.headers).get('Authorization');
      return new Response(null, { status: 204 });
    };

    await logoutFromBackend();
    assert.equal(calls, 0);

    localStorageMock.setItem(ACCESS_TOKEN_KEY, 'token-to-revoke');
    await logoutFromBackend();
    assert.equal(calls, 1);
    assert.equal(authHeader, 'Bearer token-to-revoke');
  });

  it('restores session via GET /api/auth/me and refreshes once on expired access token', async () => {
    localStorageMock.setItem(ACCESS_TOKEN_KEY, 'expired-access');
    localStorageMock.setItem(REFRESH_TOKEN_KEY, 'valid-refresh');

    const calls: Array<{ url: string; auth: string | null }> = [];
    let refreshedCallbackCalled = false;

    cleanupAuth?.();
    cleanupAuth = configureApiAuthHandlers({
      onRefreshed: (result) => {
        refreshedCallbackCalled = result.tokens.accessToken === 'new-access';
      },
    });

    globalThis.fetch = async (input, init) => {
      const url = String(input);
      const auth = new Headers(init?.headers).get('Authorization');
      calls.push({ url, auth });

      if (url.endsWith('/api/auth/me') && auth === 'Bearer expired-access') {
        return jsonResponse({ status: 401, error: 'Unauthorized', message: 'Expired' }, 401);
      }
      if (url.endsWith('/api/auth/refresh')) {
        const body = JSON.parse(String(init?.body)) as { refreshToken: string };
        assert.equal(body.refreshToken, 'valid-refresh');
        return jsonResponse({
          accessToken: 'new-access',
          refreshToken: 'new-refresh',
          tokenType: 'Bearer',
          expiresInMs: 900000,
          user: sampleBackendUser,
        });
      }
      if (url.endsWith('/api/auth/me') && auth === 'Bearer new-access') {
        return jsonResponse(sampleBackendUser);
      }
      return jsonResponse({ status: 500, error: 'Unexpected', message: url }, 500);
    };

    const user = await fetchCurrentUser();
    assert.equal(user.id, '42');
    assert.equal(refreshedCallbackCalled, true);
    assert.equal(getStoredAccessToken(), 'new-access');
    assert.equal(getStoredRefreshToken(), 'new-refresh');
    assert.equal(calls.length, 3);
    assert.equal(calls[0].auth, 'Bearer expired-access');
    assert.ok(calls[1].url.endsWith('/api/auth/refresh'));
    assert.equal(calls[2].auth, 'Bearer new-access');
  });

  it('deduplicates concurrent refresh requests and clears session if refresh fails', async () => {
    localStorageMock.setItem(ACCESS_TOKEN_KEY, 'expired-access');
    localStorageMock.setItem(REFRESH_TOKEN_KEY, 'revoked-refresh');

    let refreshCount = 0;
    let expiredCalled = 0;

    cleanupAuth?.();
    cleanupAuth = configureApiAuthHandlers({
      onSessionExpired: () => {
        expiredCalled += 1;
      },
    });

    globalThis.fetch = async (input) => {
      const url = String(input);
      if (url.endsWith('/api/auth/refresh')) {
        refreshCount += 1;
        await new Promise((resolve) => setTimeout(resolve, 10));
        return jsonResponse(
          { status: 401, error: 'Unauthorized', message: 'Refresh token has been revoked.' },
          401
        );
      }
      return jsonResponse({ status: 401, error: 'Unauthorized', message: 'Expired' }, 401);
    };

    const results = await Promise.allSettled([fetchCurrentUser(), fetchCurrentUser()]);
    assert.equal(results[0].status, 'rejected');
    assert.equal(results[1].status, 'rejected');
    assert.equal(refreshCount, 1);
    assert.equal(expiredCalled, 1);
    assert.equal(getStoredAccessToken(), null);
    assert.equal(getStoredRefreshToken(), null);
  });
});
