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
      ? "On Hostinger set DATABASE_HOST=127.0.0.1 (not srv....hstgr.io). Also quote passwords that contain #."
      : undefined;
    return NextResponse.json({ ok: false, error: message, hint }, { status: 503 });
  }
}
