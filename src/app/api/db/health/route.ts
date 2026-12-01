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
    const clientMatch = message.match(/@'([^']+)'/);
    const clientIp = clientMatch?.[1];
    const hint = message.includes("Access denied")
      ? [
          clientIp ? `Current blocked client IP: ${clientIp}.` : null,
          "Hostinger Node outbound IPs change (seen IPv6 and 193.203.184.151), so single-IP allowlists fail.",
          "Fix: hPanel → Databases → External connections → Allow IP → enter % → Allow.",
          "Then restart the Node app.",
          'Keep DATABASE_HOST=srv1643.hstgr.io and DATABASE_PASSWORD="Jh+pqV#NW5".',
        ]
          .filter(Boolean)
          .join(" ")
      : undefined;
    return NextResponse.json(
      {
        ok: false,
        error: message,
        host: process.env.DATABASE_HOST || null,
        clientIp: clientIp || null,
        hint,
      },
      { status: 503 },
    );
  }
}
