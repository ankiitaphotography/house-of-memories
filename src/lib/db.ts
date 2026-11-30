import mysql, { type Pool, type ResultSetHeader, type RowDataPacket } from "mysql2/promise";

let pool: Pool | null = null;

function env(name: string) {
  const value = process.env[name]?.trim();
  if (!value) return undefined;
  // Hostinger / dotenv often wrap values in quotes; strip them.
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    return value.slice(1, -1);
  }
  return value;
}

export function getPool() {
  if (pool) return pool;

  const host = env("DATABASE_HOST");
  const user = env("DATABASE_USER");
  const password = env("DATABASE_PASSWORD");
  const database = env("DATABASE_NAME");

  if (!host || !user || !password || !database) {
    throw new Error("Missing DATABASE_* environment variables");
  }

  pool = mysql.createPool({
    host,
    port: Number(env("DATABASE_PORT") || 3306),
    user,
    password,
    database,
    waitForConnections: true,
    connectionLimit: 5,
    timezone: "Z",
    // Prefer IPv4 on Hostinger (avoids some ::1 / IPv6 auth mismatches).
    ...(host === "localhost" ? { host: "127.0.0.1" } : {}),
  });

  return pool;
}

export async function queryRows<T extends RowDataPacket[]>(sql: string, params?: unknown[]) {
  const [rows] = await getPool().query<T>(sql, params as never);
  return rows;
}

export async function execute(sql: string, params?: unknown[]) {
  const [result] = await getPool().execute<ResultSetHeader>(sql, params as never);
  return result;
}
