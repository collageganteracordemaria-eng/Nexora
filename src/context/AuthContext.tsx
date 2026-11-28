"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import { ROUTES } from "@/lib/routes";
import type { AuthResponse, LoginPayload, RegisterPayload, User } from "@/types/user";

const TOKEN_KEY = "nexora_token";
const USER_KEY = "nexora_user";

interface AuthContextValue {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (payload: LoginPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
      const storedToken = localStorage.getItem(TOKEN_KEY);
      const storedUser = localStorage.getItem(USER_KEY);
      if (storedToken && storedUser) {
        const parsedUser = JSON.parse(storedUser) as User;
        if (parsedUser && typeof parsedUser.id === "string" && typeof parsedUser.email === "string") {
          setToken(storedToken);
          setUser(parsedUser);
        } else {
          localStorage.removeItem(TOKEN_KEY);
          localStorage.removeItem(USER_KEY);
        }
      } else if (storedToken || storedUser) {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
      }
    } catch {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // La API devolvió 401 con un token guardado: sesión caducada -> se limpia y se vuelve a modo invitado.
  useEffect(() => {
    const onUnauthorized = () => {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      setToken(null);
      setUser(null);
    };
    window.addEventListener("nexora:unauthorized", onUnauthorized);
    return () => window.removeEventListener("nexora:unauthorized", onUnauthorized);
  }, []);

  const persistSession = useCallback((data: AuthResponse) => {
    localStorage.setItem(TOKEN_KEY, data.accessToken);
    localStorage.setItem(USER_KEY, JSON.stringify(data.user));
    setToken(data.accessToken);
    setUser(data.user);
  }, []);

  const login = useCallback(
    async (payload: LoginPayload) => {
      const data = await api.post<AuthResponse>("/auth/login", payload);
      persistSession(data);
      router.push(typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("next") || ROUTES.home : ROUTES.home);
    },
    [persistSession, router]
  );

  const register = useCallback(
    async (payload: RegisterPayload) => {
      const data = await api.post<AuthResponse>("/auth/register", payload);
      persistSession(data);
      router.push(typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("next") || ROUTES.home : ROUTES.home);
    },
    [persistSession, router]
  );

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
    router.push(ROUTES.home);
  }, [router]);

  const value = useMemo(
    () => ({ user, token, isLoading, login, register, logout }),
    [user, token, isLoading, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de AuthProvider");
  return ctx;
}

export { ApiError };