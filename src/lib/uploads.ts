import path from "path";

/**
 * Persistent upload storage.
 *
 * Hostinger/git auto-deploy replaces the app folder and would wipe files inside it.
 * Set UPLOAD_DIR on the server to a folder OUTSIDE the deployed app, e.g.:
 *   UPLOAD_DIR=/home/USER/persistent/house-of-memories-uploads
 *
 * Local default: `storage/uploads` (gitignored, not wiped by most deploys either once
 * you point production at UPLOAD_DIR outside the repo).
 */
export function getUploadsDir() {
  const configured = process.env.UPLOAD_DIR?.trim();
  if (configured) return path.resolve(configured);
  return path.resolve(process.cwd(), "storage", "uploads");
}

/** Older local/prod files may still sit under public/uploads. */
export function getLegacyUploadsDir() {
  return path.resolve(process.cwd(), "public", "uploads");
}

export function safeUploadFilename(raw: string) {
  const filename = path.basename(String(raw ?? "").trim());
  if (!filename || filename !== String(raw).trim() || filename.includes("..")) return null;
  return filename;
}

function pathInsideDir(dir: string, filename: string) {
  const absolute = path.resolve(dir, filename);
  if (absolute !== path.join(dir, filename)) return null;
  return absolute;
}

/** Resolve a /uploads/<file> URL to an absolute path (primary dir, then legacy). */
export function resolveUploadFilePath(url: string) {
  try {
    const pathname = url.startsWith("http") ? new URL(url).pathname : url;
    const match = pathname.match(/^\/uploads\/([^/]+)$/);
    if (!match) return null;
    const filename = safeUploadFilename(match[1]);
    if (!filename) return null;
    return pathInsideDir(getUploadsDir(), filename) ?? pathInsideDir(getLegacyUploadsDir(), filename);
  } catch {
    return null;
  }
}

export function resolveUploadFileCandidates(filename: string) {
  const safe = safeUploadFilename(filename);
  if (!safe) return [];
  return [pathInsideDir(getUploadsDir(), safe), pathInsideDir(getLegacyUploadsDir(), safe)].filter(
    (item): item is string => Boolean(item),
  );
}

export function contentTypeForFilename(filename: string) {
  const ext = path.extname(filename).toLowerCase();
  if (ext === ".png") return "image/png";
  if (ext === ".webp") return "image/webp";
  if (ext === ".gif") return "image/gif";
  if (ext === ".jpg" || ext === ".jpeg") return "image/jpeg";
  return "application/octet-stream";
}
