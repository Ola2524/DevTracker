import type { MarketInsightsResponse, MarketSkillsResponse } from "@/types/api";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export async function fetchApi<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}/api/v1${endpoint}`, {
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
