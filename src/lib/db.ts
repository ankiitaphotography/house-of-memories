import mysql, { type Pool, type ResultSetHeader, type RowDataPacket } from "mysql2/promise";

let pool: Pool | null = null;

export function getPool() {
  if (pool) return pool;

  const host = process.env.DATABASE_HOST;
  const user = process.env.DATABASE_USER;
  const password = process.env.DATABASE_PASSWORD;
  const database = process.env.DATABASE_NAME;

  if (!host || !user || !password || !database) {
    throw new Error("Missing DATABASE_* environment variables");
  }

  pool = mysql.createPool({
    host,
    port: Number(process.env.DATABASE_PORT || 3306),
    user,
    password,
    database,
    waitForConnections: true,
    connectionLimit: 5,
    namedPlaceholders: true,
    timezone: "Z",
  });

  return pool;
}

export async function queryRows<T extends RowDataPacket[]>(sql: string, params?: Record<string, unknown> | unknown[]) {
  const [rows] = await getPool().query<T>(sql, params);
  return rows;
}

export async function execute(sql: string, params?: Record<string, unknown> | unknown[]) {
  const [result] = await getPool().execute<ResultSetHeader>(sql, params);
  return result;
}
