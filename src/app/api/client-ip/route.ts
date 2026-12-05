import { NextRequest, NextResponse } from "next/server";

const ALLOWED_HINT_IP = "192.168.31.121";

function normalizeIp(raw: string | null | undefined) {
  if (!raw) return "";
  let ip = raw.split(",")[0]?.trim() ?? "";
  if (ip.startsWith("::ffff:")) ip = ip.slice(7);
  if (ip === "::1") return "127.0.0.1";
  return ip;
}

function clientIpFromRequest(request: NextRequest) {
  const headers = request.headers;
  return normalizeIp(
    headers.get("x-forwarded-for") ||
      headers.get("x-real-ip") ||
      headers.get("cf-connecting-ip") ||
      headers.get("x-client-ip") ||
      request.ip,
  );
}

export async function GET(request: NextRequest) {
  const ip = clientIpFromRequest(request);
  return NextResponse.json({
    ip,
    showLoginHint: ip === ALLOWED_HINT_IP,
  });
}
