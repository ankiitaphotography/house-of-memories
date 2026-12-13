import { randomUUID } from "crypto";
import { mkdir, unlink, writeFile } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

const MAX_BYTES = 20 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

function uploadsDir() {
  return path.join(process.cwd(), "public", "uploads");
}

function extensionFor(type: string, filename: string) {
  const fromName = path.extname(filename).toLowerCase();
  if (fromName && fromName.length <= 5) return fromName;
  if (type === "image/png") return ".png";
  if (type === "image/webp") return ".webp";
  if (type === "image/gif") return ".gif";
  return ".jpg";
}

/** Only allow deleting files that live directly under public/uploads. */
function resolveUploadPath(url: string) {
  try {
    const pathname = url.startsWith("http") ? new URL(url).pathname : url;
    const match = pathname.match(/^\/uploads\/([^/]+)$/);
    if (!match) return null;
    const filename = path.basename(match[1]);
    if (!filename || filename !== match[1] || filename.includes("..")) return null;
    const uploadRoot = path.resolve(uploadsDir());
    const absolute = path.resolve(uploadRoot, filename);
    if (absolute !== path.join(uploadRoot, filename)) return null;
    return absolute;
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  try {
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Choose an image file to upload." }, { status: 400 });
    }
    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json({ error: "Only JPG, PNG, WEBP, or GIF images are allowed." }, { status: 400 });
    }
    if (file.size <= 0 || file.size > MAX_BYTES) {
      return NextResponse.json({ error: "Image must be under 20 MB." }, { status: 400 });
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    const filename = `${Date.now()}-${randomUUID().slice(0, 8)}${extensionFor(file.type, file.name)}`;
    const uploadDir = uploadsDir();
    await mkdir(uploadDir, { recursive: true });
    await writeFile(path.join(uploadDir, filename), bytes);

    return NextResponse.json({
      url: `/uploads/${filename}`,
      filename,
      size: file.size,
      type: file.type,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Upload failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as { urls?: string[]; url?: string } | null;
    const urls = [
      ...(Array.isArray(body?.urls) ? body.urls : []),
      ...(body?.url ? [body.url] : []),
    ]
      .map((item) => String(item ?? "").trim())
      .filter(Boolean);

    if (!urls.length) {
      return NextResponse.json({ error: "No upload URLs provided." }, { status: 400 });
    }

    let deleted = 0;
    for (const url of urls) {
      const filePath = resolveUploadPath(url);
      if (!filePath) continue;
      try {
        await unlink(filePath);
        deleted += 1;
      } catch {
        // Missing file is fine — gallery row is still removed by the client.
      }
    }

    return NextResponse.json({ deleted });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Delete failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
