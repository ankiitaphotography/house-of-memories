const LIVE_API_BASE = "https://houseofmemories.studio/api";

/**
 * Builds absolute or same-origin API URLs.
 * - Production default: https://houseofmemories.studio/api
 * - Override with NEXT_PUBLIC_API_BASE_URL when needed
 * - Local/dev: relative "/api" (unless NEXT_PUBLIC_API_BASE_URL is set)
 */
export function getApiBaseUrl() {
  const raw = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();
  if (raw) return raw.replace(/\/$/, "");
  if (process.env.NODE_ENV === "production") return LIVE_API_BASE;
  return "/api";
}

export function apiUrl(path: string) {
  const base = getApiBaseUrl();
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${base}${normalized}`;
}
