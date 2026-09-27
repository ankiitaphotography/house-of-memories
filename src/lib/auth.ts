import { DUMMY_LOGIN, dummySessionUser } from "@/data/dummy";
import type { SessionUser } from "@/types";

export const AUTH_STORAGE_KEY = "hom.session";

export function readSession(): SessionUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as SessionUser) : null;
  } catch {
    return null;
  }
}

export function writeSession(user: SessionUser) {
  window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
}

export function clearSession() {
  window.localStorage.removeItem(AUTH_STORAGE_KEY);
}

export function authenticate(email: string, password: string): SessionUser | null {
  const normalized = email.trim().toLowerCase();
  const validEmail =
    normalized === DUMMY_LOGIN.email || normalized === "admin";
  const validPassword = password === DUMMY_LOGIN.password || password === "admin123";

  if (validEmail && validPassword) {
    return dummySessionUser;
  }
  return null;
}
