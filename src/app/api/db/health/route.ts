import { NextResponse } from "next/server";
import { ensureStoreTable, pingDatabase } from "@/lib/store";

export async function GET() {
  try {
    await pingDatabase();
    await ensureStoreTable();
    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Database unavailable";
    return NextResponse.json({ ok: false, error: message }, { status: 503 });
  }
}
