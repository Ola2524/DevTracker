"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { fetchApi, clearStoredTokens, getStoredTokens, storeTokens } from "@/lib/api";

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

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name?: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function applySession(data: AuthResponse): void {
  storeTokens({ accessToken: data.accessToken, refreshToken: data.refreshToken });
  if (typeof window !== "undefined") {
    window.localStorage.setItem("user", JSON.stringify(data.user));
  }
}

function clearSession(): void {
  clearStoredTokens();
  if (typeof window !== "undefined") {
    window.localStorage.removeItem("user");
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  // Restore the session on mount: if a refresh token exists, ask the API
  // for a fresh access token; on failure clear any stored session data.
  useEffect(() => {
    let cancelled = false;

    async function restore() {
      const tokens = getStoredTokens();
      if (!tokens) {
        setLoading(false);
        return;
      }
      try {
        const data = await fetchApi<AuthResponse>({
          path: "/api/v1/auth/refresh",
          method: "POST",
          body: { refreshToken: tokens.refreshToken },
        });
        if (cancelled) return;
        applySession(data);
        setUser(data.user);
      } catch {
        if (!cancelled) clearSession();
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void restore();
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const data = await fetchApi<AuthResponse>({
      path: "/api/v1/auth/login",
      method: "POST",
      body: { email, password },
    });
    applySession(data);
    setUser(data.user);
  }, []);

  const register = useCallback(
    async (email: string, password: string, name?: string) => {
      const data = await fetchApi<AuthResponse>({
        path: "/api/v1/auth/register",
        method: "POST",
        body: { email, password, ...(name ? { name } : {}) },
      });
      applySession(data);
      setUser(data.user);
    },
    []
  );

  const logout = useCallback(async () => {
    const tokens = getStoredTokens();
    try {
      if (tokens) {
        await fetchApi({
          path: "/api/v1/auth/logout",
          method: "POST",
          body: { refreshToken: tokens.refreshToken },
        });
      }
    } catch {
      // The session is cleared locally regardless of the API result.
    } finally {
      clearSession();
      setUser(null);
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ user, loading, login, register, logout }),
    [user, loading, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
