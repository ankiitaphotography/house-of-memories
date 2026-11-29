import { NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2";
import { queryRows } from "@/lib/db";
import { ensureStoreTable } from "@/lib/store";
import type { SessionUser, UserRole } from "@/types";

type UserRow = RowDataPacket & {
  id: number;
  name: string;
  email: string;
  password: string;
  role: string;
  initials: string;
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: string; password?: string };
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
    }

    await ensureStoreTable();

    let rows = await queryRows<UserRow[]>(
      `
        SELECT id, name, email, password, role, initials
        FROM studio_users
        WHERE LOWER(email) = ?
        LIMIT 1
      `,
      [email],
    );

    // Support short "admin" alias for the seeded studio admin.
    if (!rows.length && email === "admin") {
      rows = await queryRows<UserRow[]>(
        `
          SELECT id, name, email, password, role, initials
          FROM studio_users
          WHERE LOWER(email) = 'admin@houseofmemories.com'
          LIMIT 1
        `,
      );
    }

    const matched = rows[0];
    if (!matched || matched.password !== password) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }

    const user: SessionUser = {
      id: Number(matched.id),
      name: String(matched.name),
      email: String(matched.email),
      role: matched.role as UserRole,
      initials: String(matched.initials),
    };

    return NextResponse.json({ user });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Login failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
