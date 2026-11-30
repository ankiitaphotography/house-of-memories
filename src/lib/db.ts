import { lookup } from "dns/promises";
import mysql, { type Pool, type ResultSetHeader, type RowDataPacket } from "mysql2/promise";

let pool: Pool | null = null;
let poolPromise: Promise<Pool> | null = null;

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

async function resolveHost(host: string) {
  if (host === "localhost") return "127.0.0.1";
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) return host;
  try {
    const result = await lookup(host, { family: 4 });
    return result.address;
  } catch {
    return host;
  }
}

async function createPool() {
  const configuredHost = env("DATABASE_HOST");
  const user = env("DATABASE_USER");
  const password = env("DATABASE_PASSWORD");
  const database = env("DATABASE_NAME");

  if (!configuredHost || !user || !password || !database) {
    throw new Error("Missing DATABASE_* environment variables");
  }

  const host = await resolveHost(configuredHost);

  return mysql.createPool({
    host,
    port: Number(env("DATABASE_PORT") || 3306),
    user,
    password,
    database,
    waitForConnections: true,
    connectionLimit: 5,
    timezone: "Z",
  });
}

export async function getPool() {
  if (pool) return pool;
  if (!poolPromise) {
    poolPromise = createPool()
      .then((created) => {
        pool = created;
        return created;
      })
      .catch((error) => {
        poolPromise = null;
        throw error;
      });
  }
  return poolPromise;
}

export async function queryRows<T extends RowDataPacket[]>(sql: string, params?: unknown[]) {
  const [rows] = await (await getPool()).query<T>(sql, params as never);
  return rows;
}

export async function execute(sql: string, params?: unknown[]) {
  const [result] = await (await getPool()).execute<ResultSetHeader>(sql, params as never);
  return result;
}
