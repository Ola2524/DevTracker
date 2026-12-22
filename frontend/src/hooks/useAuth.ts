"use client";

import { useCallback, useState } from "react";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export interface AuthUser {
  id: string;
  email: string;
  name: string | null;
}

interface AuthResponse {
  user: AuthUser;
  accessToken: string;
  refreshToken: string;
}

interface UseAuthResult {
  user: AuthUser | null;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  register: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => void;
}

/** Map a failed auth response to a friendly, user-facing message. */
function friendlyError(status: number, serverMessage: string): string {
  if (status === 401) return "Invalid credentials. Please check your email and password.";
  if (status === 409) return "Email already registered. Try logging in instead.";
  if (status === 400) return "Please check your details — password must be at least 8 characters.";
  return serverMessage || "Something went wrong. Please try again.";
}

async function authRequest(
  path: string,
  body: Record<string, string>,
): Promise<{ ok: true; data: AuthResponse } | { ok: false; message: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/v1/auth/${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const json: unknown = await res.json().catch(() => null);

    if (!res.ok) {
      const serverMessage =
        typeof json === "object" && json !== null && "error" in json
          ? String((json as { error: unknown }).error)
          : "";
      return { ok: false, message: friendlyError(res.status, serverMessage) };
    }

    return { ok: true, data: json as AuthResponse };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Network error. Please try again.",
    };
  }
}

/**
 * useAuth — client-side auth state hook.
 *
 * On success, stores the token pair in localStorage and keeps the user in state.
 * Returns whether the request succeeded so pages can redirect.
 */
export function useAuth(): UseAuthResult {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const login = useCallback(async (email: string, password: string): Promise<boolean> => {
    setLoading(true);
    setError(null);
    const result = await authRequest("login", { email, password });
    setLoading(false);

    if (!result.ok) {
      setError(result.message);
      return false;
    }

    localStorage.setItem("accessToken", result.data.accessToken);
    localStorage.setItem("refreshToken", result.data.refreshToken);
    setUser(result.data.user);
    return true;
  }, []);

  const register = useCallback(
    async (name: string, email: string, password: string): Promise<boolean> => {
      setLoading(true);
      setError(null);
      const result = await authRequest("register", { name, email, password });
      setLoading(false);

      if (!result.ok) {
        setError(result.message);
        return false;
      }

      localStorage.setItem("accessToken", result.data.accessToken);
      localStorage.setItem("refreshToken", result.data.refreshToken);
      setUser(result.data.user);
      return true;
    },
    [],
  );

  const logout = useCallback((): void => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    setUser(null);
  }, []);

  return { user, loading, error, login, register, logout };
}
