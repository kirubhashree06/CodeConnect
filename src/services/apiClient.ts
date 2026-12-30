export interface ApiErrorPayload {
  timestamp?: string;
  status: number;
  error: string;
  message: string;
  path?: string;
  fieldErrors?: Record<string, string> | null;
}

export class ApiError extends Error {
  readonly status: number;
  readonly error: string;
  readonly path?: string;
  readonly fieldErrors?: Record<string, string> | null;
  readonly isNetworkError: boolean;

  constructor(payload: ApiErrorPayload, isNetworkError = false) {
    super(payload.message);
    this.name = 'ApiError';
    this.status = payload.status;
    this.error = payload.error;
    this.path = payload.path;
    this.fieldErrors = payload.fieldErrors ?? null;
    this.isNetworkError = isNetworkError;
  }
}

export interface RequestOptions extends Omit<RequestInit, 'method' | 'body'> {
  body?: unknown;
  query?: Record<string, string | number | boolean | undefined | null>;
  skipAuth?: boolean;
  /** Internal guard to prevent infinite refresh loops. */
  _isRetry?: boolean;
}

type TokenProvider = () => string | null;
type RefreshHandler = () => Promise<string | null>;

let tokenProvider: TokenProvider = () => null;
let refreshHandler: RefreshHandler | null = null;

export function setAccessTokenProvider(provider: TokenProvider): void {
  tokenProvider = provider;
}

export function setTokenRefreshHandler(handler: RefreshHandler | null): void {
  refreshHandler = handler;
}

export function getApiBaseUrl(): string {
  const configured = import.meta.env?.VITE_API_BASE_URL?.trim();
  const base = configured && configured.length > 0 ? configured : 'http://localhost:8080';
  return base.replace(/\/+$/, '');
}

function buildUrl(path: string, query?: RequestOptions['query']): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = new URL(`${getApiBaseUrl()}${normalizedPath}`);
  if (query) {
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null && String(value) !== '') {
        url.searchParams.set(key, String(value));
      }
    });
  }
  return url.toString();
}

async function parseErrorResponse(response: Response): Promise<ApiError> {
  const contentType = response.headers.get('content-type') ?? '';
  if (contentType.includes('application/json')) {
    try {
      const data = (await response.json()) as Partial<ApiErrorPayload>;
      return new ApiError({
        timestamp: data.timestamp,
        status: data.status ?? response.status,
        error: data.error ?? response.statusText,
        message: data.message ?? 'Request failed.',
        path: data.path,
        fieldErrors: data.fieldErrors ?? null,
      });
    } catch {
      // Fall through to generic HTTP error
    }
  }
  return new ApiError({
    status: response.status,
    error: response.statusText || 'HTTP Error',
    message: `Request failed with status ${response.status}.`,
  });
}

async function request<T>(method: string, path: string, options: RequestOptions = {}): Promise<T> {
  const { body, query, skipAuth = false, _isRetry = false, headers: customHeaders, ...rest } = options;

  const headers = new Headers(customHeaders);
  if (body !== undefined && !(body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (!skipAuth && !headers.has('Authorization')) {
    const token = tokenProvider();
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  let response: Response;
  try {
    response = await fetch(buildUrl(path, query), {
      ...rest,
      method,
      headers,
      body: body === undefined ? undefined : body instanceof FormData ? body : JSON.stringify(body),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Network request failed.';
    throw new ApiError(
      { status: 0, error: 'Network Error', message: `Unable to reach the server. ${message}` },
      true
    );
  }

  if (response.status === 401 && !skipAuth && !_isRetry && refreshHandler) {
    const newToken = await refreshHandler();
    if (newToken) {
      const retryHeaders = new Headers(customHeaders);
      retryHeaders.set('Authorization', `Bearer ${newToken}`);
      return request<T>(method, path, {
        ...options,
        headers: retryHeaders,
        _isRetry: true,
      });
    }
  }

  if (!response.ok) {
    throw await parseErrorResponse(response);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const contentType = response.headers.get('content-type') ?? '';
  if (contentType.includes('application/json')) {
    return (await response.json()) as T;
  }
  return (await response.text()) as unknown as T;
}

export const apiClient = {
  get: <T>(path: string, options?: RequestOptions) => request<T>('GET', path, options),
  post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>('POST', path, { ...options, body }),
  put: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>('PUT', path, { ...options, body }),
  patch: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>('PATCH', path, { ...options, body }),
  delete: <T = void>(path: string, options?: RequestOptions) => request<T>('DELETE', path, options),
};
