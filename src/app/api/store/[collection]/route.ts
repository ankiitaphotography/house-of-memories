import { NextResponse } from "next/server";
import { ensureStoreTable, getCollection, isStoreCollection, setCollection } from "@/lib/store";

type RouteContext = { params: Promise<{ collection: string }> };

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { collection } = await context.params;
    if (!isStoreCollection(collection)) {
      return NextResponse.json({ error: "Unknown collection" }, { status: 404 });
    }

    await ensureStoreTable();
    const data = await getCollection(collection);
    return NextResponse.json(data);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Database error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(request: Request, context: RouteContext) {
  try {
    const { collection } = await context.params;
    if (!isStoreCollection(collection)) {
      return NextResponse.json({ error: "Unknown collection" }, { status: 404 });
    }

    const body = await request.json();
    await ensureStoreTable();
    await setCollection(collection, body);
    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Database error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
