const ALLOWED_EMBED_HOSTS = new Set([
  "www.youtube.com",
  "youtube.com",
  "www.youtube-nocookie.com",
  "youtube-nocookie.com",
  "www.instagram.com",
  "instagram.com",
]);

function normalizeHost(hostname: string) {
  return hostname.replace(/^www\./, "");
}

function isAllowedEmbedUrl(embedUrl: string) {
  try {
    const host = normalizeHost(new URL(embedUrl).hostname);
    return ALLOWED_EMBED_HOSTS.has(host) || ALLOWED_EMBED_HOSTS.has(`www.${host}`);
  } catch {
    return false;
  }
}

/** Turns a YouTube / Instagram link or pasted iframe into a safe embed URL for the public site. */
export function parseVideoEmbed(input: string | undefined): string | null {
  const raw = (input ?? "").trim();
  if (!raw) return null;

  const iframeMatch = raw.match(/<iframe[\s\S]*?\ssrc=["']([^"']+)["']/i);
  if (iframeMatch) {
    const src = iframeMatch[1].trim();
    return isAllowedEmbedUrl(src) ? src : null;
  }

  let url: URL;
  try {
    url = new URL(raw.startsWith("http") ? raw : `https://${raw}`);
  } catch {
    return null;
  }

  const host = normalizeHost(url.hostname);

  if (host === "youtube.com" || host === "youtube-nocookie.com") {
    const id = url.searchParams.get("v");
    if (id) return `https://www.youtube.com/embed/${id}`;
    const shorts = url.pathname.match(/^\/shorts\/([^/]+)/);
    if (shorts?.[1]) return `https://www.youtube.com/embed/${shorts[1]}`;
    const embed = url.pathname.match(/^\/embed\/([^/]+)/);
    if (embed?.[1]) return `https://www.youtube.com/embed/${embed[1]}`;
  }

  if (host === "youtu.be") {
    const id = url.pathname.replace(/^\//, "").split("/")[0];
    if (id) return `https://www.youtube.com/embed/${id}`;
  }

  if (host === "instagram.com") {
    const path = url.pathname.replace(/\/$/, "");
    const match = path.match(/^\/(reel|p|tv)\/([^/]+)/);
    if (match) return `https://www.instagram.com/${match[1]}/${match[2]}/embed`;
    if (path.endsWith("/embed")) return url.toString();
  }

  if (url.pathname.includes("/embed") && isAllowedEmbedUrl(url.toString())) {
    return url.toString();
  }

  return null;
}