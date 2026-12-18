import { NextResponse } from "next/server";
import { ensureStoreTable, getCollection, isStoreCollection, setCollection } from "@/lib/store";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ collection: string }> };

// Hostinger's CDN / LiteSpeed cache can otherwise serve stale JSON after a studio edit.
const NO_STORE = { "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0" };

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { collection } = await context.params;
    if (!isStoreCollection(collection)) {
      return NextResponse.json({ error: "Unknown collection" }, { status: 404, headers: NO_STORE });
    }

    await ensureStoreTable();
    const data = await getCollection(collection);
    return NextResponse.json(data, { headers: NO_STORE });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Database error";
    return NextResponse.json({ error: message }, { status: 500, headers: NO_STORE });
  }
}

export async function PUT(request: Request, context: RouteContext) {
  try {
    const { collection } = await context.params;
    if (!isStoreCollection(collection)) {
      return NextResponse.json({ error: "Unknown collection" }, { status: 404, headers: NO_STORE });
    }

    const body = await request.json();
    await ensureStoreTable();
    await setCollection(collection, body);
    return NextResponse.json({ ok: true }, { headers: NO_STORE });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Database error";
    return NextResponse.json({ error: message }, { status: 500, headers: NO_STORE });
  }
}
