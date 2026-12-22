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
import {
  clearStoredTokens,
  fetchApi,
  getStoredTokens,
  storeTokens,
} from "../lib/api";

export interface User {
  id: string;
  email: string;
  name: string;
}

interface AuthTokensResponse {
  accessToken: string;
  refreshToken: string;
}

interface AuthPayloadResponse extends AuthTokensResponse {
  user?: Partial<User> | null;
}

/** Flat profile shape (GET /api/v1/profile) — userId instead of id, no email. */
interface FlatProfileResponse {
  userId?: string;
  id?: string;
  email?: string;
  name?: string;
}

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (email: string, password: string, name: string) => Promise<User>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function normalizeUser(data: Partial<User> | FlatProfileResponse | null | undefined): User | null {
  if (!data || typeof data !== "object") return null;
  const id = typeof data.id === "string" && data.id ? data.id : undefined;
  const userId =
    "userId" in data && typeof data.userId === "string" && data.userId
      ? data.userId
      : undefined;
  const resolvedId = id ?? userId;
  if (!resolvedId) return null;
  return {
    id: resolvedId,
    email: typeof data.email === "string" ? data.email : "",
    name: typeof data.name === "string" ? data.name : "",
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const loadProfile = useCallback(async (): Promise<User | null> => {
    const profile = await fetchApi<FlatProfileResponse>({
      path: "/api/v1/profile",
      method: "GET",
    });
    return normalizeUser(profile);
  }, []);

  useEffect(() => {
    let cancelled = false;

    const validateSession = async (): Promise<void> => {
      const tokens = getStoredTokens();
      if (!tokens) {
        setLoading(false);
        return;
      }
      try {
        const profileUser = await loadProfile();
        if (!cancelled) setUser(profileUser);
      } catch (error) {
        // Invalid/expired session — clear tokens so the user can log in again.
        clearStoredTokens();
        if (!cancelled) setUser(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void validateSession();

    return () => {
      cancelled = true;
    };
  }, [loadProfile]);

  const login = useCallback(
    async (email: string, password: string): Promise<User> => {
      const data = await fetchApi<AuthPayloadResponse>({
        path: "/api/v1/auth/login",
        method: "POST",
        body: { email, password },
      });
      storeTokens({
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
      });
      const nextUser = normalizeUser(data.user);
      setUser(nextUser);
      return (
        nextUser ?? { id: "", email, name: typeof data.user?.name === "string" ? data.user.name : "" }
      );
    },
    []
  );

  const register = useCallback(
    async (email: string, password: string, name: string): Promise<User> => {
      const data = await fetchApi<AuthPayloadResponse>({
        path: "/api/v1/auth/register",
        method: "POST",
        body: { email, password, name },
      });
      storeTokens({
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
      });
      const nextUser = normalizeUser(data.user);
      setUser(nextUser);
      return nextUser ?? { id: "", email, name };
    },
    []
  );

  const logout = useCallback(async (): Promise<void> => {
    try {
      await fetchApi({
        path: "/api/v1/auth/logout",
        method: "POST",
      });
    } catch {
      // Ignore logout failures — always clear local session state.
    }
    clearStoredTokens();
    setUser(null);
  }, []);

  const refreshUser = useCallback(async (): Promise<void> => {
    const profileUser = await loadProfile();
    setUser(profileUser);
  }, [loadProfile]);

  const value = useMemo<AuthContextValue>(
    () => ({ user, loading, login, register, logout, refreshUser }),
    [user, loading, login, register, logout, refreshUser]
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
