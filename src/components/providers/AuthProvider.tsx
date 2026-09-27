"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { authenticate, clearSession, readSession, writeSession } from "@/lib/auth";
import type { SessionUser } from "@/types";

interface AuthContextValue {
  user: SessionUser | null;
  ready: boolean;
  login: (email: string, password: string) => { ok: boolean; message?: string };
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setUser(readSession());
    setReady(true);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      ready,
      login: (email, password) => {
        const next = authenticate(email, password);
        if (!next) {
          return { ok: false, message: "Invalid email or password. Use the demo credentials below." };
        }
        writeSession(next);
        setUser(next);
        return { ok: true };
      },
      logout: () => {
        clearSession();
        setUser(null);
      },
    }),
    [user, ready],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
