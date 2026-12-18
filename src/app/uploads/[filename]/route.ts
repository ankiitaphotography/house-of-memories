import { createReadStream } from "fs";
import { access, constants, stat } from "fs/promises";
import { Readable } from "stream";
import { NextResponse } from "next/server";
import { contentTypeForFilename, resolveUploadFileCandidates, safeUploadFilename } from "@/lib/uploads";

export const runtime = "nodejs";

type RouteContext = { params: Promise<{ filename: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const { filename: raw } = await context.params;
  const filename = safeUploadFilename(raw);
  if (!filename) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  for (const absolute of resolveUploadFileCandidates(filename)) {
    try {
      await access(absolute, constants.R_OK);
      const info = await stat(absolute);
      if (!info.isFile()) continue;

      const stream = createReadStream(absolute);
      return new NextResponse(Readable.toWeb(stream) as ReadableStream, {
        headers: {
          "Content-Type": contentTypeForFilename(filename),
          "Content-Length": String(info.size),
          "Cache-Control": "public, max-age=31536000, immutable",
          "Content-Disposition": "inline",
          "X-Content-Type-Options": "nosniff",
        },
      });
    } catch {
      // try next candidate (primary storage, then legacy public/uploads)
    }
  }

  return NextResponse.json({ error: "Not found" }, { status: 404 });
}
