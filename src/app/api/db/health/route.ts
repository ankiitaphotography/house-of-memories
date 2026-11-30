import { NextResponse } from "next/server";
import { ensureStoreTable, pingDatabase } from "@/lib/store";

export async function GET() {
  try {
    await pingDatabase();
    await ensureStoreTable();
    return NextResponse.json({
      ok: true,
      host: process.env.DATABASE_HOST || null,
      database: process.env.DATABASE_NAME || null,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Database unavailable";
    const hint = message.includes("Access denied")
      ? [
          "MySQL is blocking client IP 2a02:4780:11:1234::97 (this is NOT 82.112.232.231).",
          "In hPanel → Databases → External connections, allow exactly: 2a02:4780:11:1234::97",
          "Or allow % for a quick test.",
          "82.112.232.231 is the server IP (optional DATABASE_HOST), not the client IP to whitelist.",
          'Keep DATABASE_PASSWORD="Jh+pqV#NW5" quoted.',
        ].join(" ")
      : undefined;
    return NextResponse.json(
      {
        ok: false,
        error: message,
        host: process.env.DATABASE_HOST || null,
        hint,
      },
      { status: 503 },
    );
  }
}
