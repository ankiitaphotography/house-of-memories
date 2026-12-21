import { apiUrl } from "@/lib/api";

export async function uploadImageFile(file: File, options?: { portfolioWatermark?: boolean }) {
  const body = new FormData();
  body.append("file", file);
  if (options?.portfolioWatermark) body.append("portfolio", "true");
  const response = await fetch(apiUrl("/upload"), { method: "POST", body });
  const payload = (await response.json().catch(() => null)) as { url?: string; error?: string } | null;
  if (!response.ok || !payload?.url) {
    throw new Error(payload?.error || "Upload failed");
  }
  return payload.url;
}