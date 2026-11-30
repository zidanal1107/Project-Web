"use client";

import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { db } from "@/services/client/db.service";
import type { LoginCredentials } from "../types/client/auth.types";

const ME_QUERY_KEY = ["auth", "me"] as const;

type Admin = Awaited<ReturnType<typeof db.getMe>>;

// Dipakai UI (sidebar, header). Nama diturunkan dari email karena
// /auth/me hanya mengembalikan admin_id dan email.
export type AuthUser = Admin & { name: string; role: "admin" };

interface AuthContextType {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean; // mengecek sesi atau sedang login
  isSubmitting: boolean; // hanya saat proses login
  error: string | null;
  login: (credentials: LoginCredentials) => Promise<boolean>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Sumber kebenaran: cookie session di server
  const { data, isLoading: isSessionLoading } = useQuery({
    queryKey: ME_QUERY_KEY,
    queryFn: () => db.getMe(),
    retry: false,
    staleTime: 60_000,
  });

  const user: AuthUser | null = data
    ? { ...data, name: data.email.split("@")[0], role: "admin" }
    : null;

  const login = async (credentials: LoginCredentials): Promise<boolean> => {
    setIsSubmitting(true);
    setError(null);
    try {
      const admin = await db.login(
        credentials.email.trim().toLowerCase(),
        credentials.password
      );
      queryClient.setQueryData(ME_QUERY_KEY, admin);
      return true;
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Email atau password salah"
      );
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const logout = async () => {
    setError(null);
    try {
      await db.logout();
    } finally {
      queryClient.clear();
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isLoading: isSessionLoading || isSubmitting,
        isSubmitting,
        error,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}