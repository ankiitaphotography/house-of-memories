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

  const configuredHost = env("DATABASE_HOST");
  const user = env("DATABASE_USER");
  const password = env("DATABASE_PASSWORD");
  const database = env("DATABASE_NAME");

  if (!configuredHost || !user || !password || !database) {
    throw new Error("Missing DATABASE_* environment variables");
  }

  // localhost → 127.0.0.1 avoids IPv6 (::1) auth issues on Hostinger Node.
  const host = configuredHost === "localhost" ? "127.0.0.1" : configuredHost;

  pool = mysql.createPool({
    host,
    port: Number(env("DATABASE_PORT") || 3306),
    user,
    password,
    database,
    waitForConnections: true,
    connectionLimit: 5,
    timezone: "Z",
    // Force IPv4 so Hostinger External MySQL allowlist (IPv4) matches.
    family: 4,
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
