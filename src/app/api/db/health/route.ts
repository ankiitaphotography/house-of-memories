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
          "Hostinger Node is connecting from IP 2a02:4780:11:1234::97.",
          "Option A (recommended for Hostinger Node): keep DATABASE_HOST=srv1643.hstgr.io and in hPanel → Databases → External connections allow that IPv6 (or %).",
          "Option B: if MySQL is on the same machine, set DATABASE_HOST=127.0.0.1.",
          'Also set DATABASE_PASSWORD="Jh+pqV#NW5" with quotes so # is not cut.',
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
