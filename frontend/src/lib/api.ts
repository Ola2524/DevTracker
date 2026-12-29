import type {
  MarketInsightsResponse,
  MarketSkillsResponse,
  AuthResponse,
  RefreshResponse,
  MeResponse,
} from "@/types/api";

// Normalize the base so the final URL always contains exactly one /api/v1:
// NEXT_PUBLIC_API_URL may already include it (e.g. http://localhost:4000/api/v1).
// Default to a same-origin relative base ("/api/v1") — the Next.js dev server
// rewrites /api/v1/* to the Express backend, so this works from any origin.
const RAW_API_URL = process.env.NEXT_PUBLIC_API_URL || "";
const API_URL = RAW_API_URL.replace(/\/api\/v1\/?$/, "");

export async function fetchApi<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const base = API_URL === "" ? "/api/v1" : API_URL.endsWith("/api/v1") ? API_URL : `${API_URL}/api/v1`;
  const res = await fetch(`${base}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });

  if (!res.ok) {
    let message = res.statusText;
    try {
      const body = (await res.json()) as { message?: string };
      if (body?.message) message = body.message;
    } catch {
      // keep statusText fallback
    }
    throw new Error(message || "Request failed");
  }

  return res.json() as Promise<T>;
}

export async function getMarketSkills(track: string, limit?: number): Promise<MarketSkillsResponse> {
  return fetchApi<MarketSkillsResponse>(
    `/market/skills?track=${encodeURIComponent(track)}${limit != null ? `&limit=${limit}` : ""}`,
  );
}

export async function getMarketInsights(track: string): Promise<MarketInsightsResponse> {
  return fetchApi<MarketInsightsResponse>(`/market/insights?track=${encodeURIComponent(track)}`);
}

export async function registerUser(email: string, password: string, name?: string): Promise<AuthResponse> {
  return fetchApi<AuthResponse>('/auth/register', { method: 'POST', body: JSON.stringify({ email, password, name }) });
}

export async function loginUser(email: string, password: string): Promise<AuthResponse> {
  return fetchApi<AuthResponse>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
}

export async function refreshTokens(refreshToken: string): Promise<RefreshResponse> {
  return fetchApi<RefreshResponse>('/auth/refresh', { method: 'POST', body: JSON.stringify({ refreshToken }) });
}

export async function logoutUser(refreshToken: string, accessToken: string): Promise<{ message: string }> {
  return fetchApi<{ message: string }>('/auth/logout', { method: 'POST', headers: { Authorization: `Bearer ${accessToken}` }, body: JSON.stringify({ refreshToken }) });
}

export async function getMe(accessToken: string): Promise<MeResponse> {
  return fetchApi<MeResponse>('/auth/me', { headers: { Authorization: `Bearer ${accessToken}` } });
}
