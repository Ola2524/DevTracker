/**
 * Typed API client for the DevTracker backend.
 *
 * - Base URL comes from NEXT_PUBLIC_API_URL (falls back to http://localhost:4000).
 * - Attaches a Bearer access token from localStorage when present.
 * - On a 401 (except for the refresh call itself), attempts one token refresh
 *   via POST /api/v1/auth/refresh and retries the original request once.
 */

const BASE_URL: string = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

const ACCESS_TOKEN_KEY = "accessToken";
const REFRESH_TOKEN_KEY = "refreshToken";

export interface ApiRequestOptions {
  path: string;
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  headers?: Record<string, string>;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface RefreshResponse {
  accessToken: string;
  refreshToken: string;
}

function getStoredToken(key: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function getStoredTokens(): AuthTokens | null {
  const accessToken = getStoredToken(ACCESS_TOKEN_KEY);
  const refreshToken = getStoredToken(REFRESH_TOKEN_KEY);
  if (!accessToken || !refreshToken) return null;
  return { accessToken, refreshToken };
}

export function storeTokens(tokens: AuthTokens): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(ACCESS_TOKEN_KEY, tokens.accessToken);
  window.localStorage.setItem(REFRESH_TOKEN_KEY, tokens.refreshToken);
}

export function clearStoredTokens(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(ACCESS_TOKEN_KEY);
  window.localStorage.removeItem(REFRESH_TOKEN_KEY);
}

interface ErrorBody {
  message?: string;
  error?: string;
}

function extractErrorMessage(body: unknown, status: number): string {
  if (body && typeof body === "object") {
    const candidate = body as ErrorBody;
    if (typeof candidate.message === "string" && candidate.message.length > 0) {
      return candidate.message;
    }
    if (typeof candidate.error === "string" && candidate.error.length > 0) {
      return candidate.error;
    }
  }
  return `Request failed with status ${status}`;
}

async function parseResponseBody(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

/**
 * Perform a single token refresh and store the rotated tokens.
 * Throws if the refresh endpoint rejects the refresh token.
 */
async function refreshTokens(): Promise<AuthTokens> {
  const refreshToken = getStoredToken(REFRESH_TOKEN_KEY);
  if (!refreshToken) {
    throw new Error("No refresh token available");
  }

  const response = await fetch(`${BASE_URL}/api/v1/auth/refresh`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken }),
  });

  const body = await parseResponseBody(response);

  if (!response.ok) {
    clearStoredTokens();
    throw new Error(extractErrorMessage(body, response.status));
  }

  const data = body as Partial<RefreshResponse>;
  if (
    typeof data.accessToken !== "string" ||
    typeof data.refreshToken !== "string"
  ) {
    clearStoredTokens();
    throw new Error("Refresh response did not contain valid tokens");
  }

  const tokens: AuthTokens = {
    accessToken: data.accessToken,
    refreshToken: data.refreshToken,
  };
  storeTokens(tokens);
  return tokens;
}

/**
 * Typed fetch wrapper around the DevTracker API.
 * Returns the parsed JSON body; throws a descriptive Error on non-ok responses.
 */
export async function fetchApi<T = unknown>(
  options: ApiRequestOptions
): Promise<T> {
  const { path, method = "GET", body, headers } = options;

  const requestHeaders: Record<string, string> = {
    "Content-Type": "application/json",
    ...headers,
  };

  const accessToken = getStoredToken(ACCESS_TOKEN_KEY);
  if (accessToken) {
    requestHeaders["Authorization"] = `Bearer ${accessToken}`;
  }

  const isRefreshCall = path === "/api/v1/auth/refresh";

  const doFetch = (): Promise<Response> =>
    fetch(`${BASE_URL}${path}`, {
      method,
      headers: requestHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });

  let response = await doFetch();

  // On 401 (and not the refresh call itself), try one refresh + retry.
  if (response.status === 401 && !isRefreshCall) {
    try {
      const tokens = await refreshTokens();
      requestHeaders["Authorization"] = `Bearer ${tokens.accessToken}`;
      response = await doFetch();
    } catch (error) {
      clearStoredTokens();
      throw error instanceof Error
        ? error
        : new Error("Session refresh failed");
    }
  }

  const responseBody = await parseResponseBody(response);

  if (!response.ok) {
    throw new Error(extractErrorMessage(responseBody, response.status));
  }

  return responseBody as T;
}
