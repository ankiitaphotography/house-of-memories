import { randomUUID } from "crypto";
import { mkdir, unlink, writeFile } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { getUploadsDir, resolveUploadFilePath } from "@/lib/uploads";
import { watermarkImageBuffer } from "@/lib/watermarkImage";

export const runtime = "nodejs";

const MAX_BYTES = 20 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

function extensionFor(type: string, filename: string) {
  const fromName = path.extname(filename).toLowerCase();
  if (fromName && fromName.length <= 5) return fromName;
  if (type === "image/png") return ".png";
  if (type === "image/webp") return ".webp";
  if (type === "image/gif") return ".gif";
  return ".jpg";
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

    const raw = Buffer.from(await file.arrayBuffer());
    const bytes = await watermarkImageBuffer(raw, file.type);
    const filename = `${Date.now()}-${randomUUID().slice(0, 8)}${extensionFor(file.type, file.name)}`;
    const uploadDir = getUploadsDir();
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
      const filePath = resolveUploadFilePath(url);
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
