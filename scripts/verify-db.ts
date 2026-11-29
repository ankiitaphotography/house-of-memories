import { config } from "dotenv";
import path from "path";
import { createRequire } from "module";

config({ path: path.resolve(process.cwd(), ".env.local") });
try {
  createRequire(import.meta.url)("tsconfig-paths/register");
} catch {
  // optional
}

async function main() {
  const { execute } = await import("../src/lib/db.ts");
  const { getCollection, listTables } = await import("../src/lib/store.ts");
  await execute("DROP TABLE IF EXISTS app_store");
  const tables = await listTables();
  const clients = await getCollection("clients");
  const events = await getCollection("package_events");
  console.log(`tables: ${tables.length}`);
  console.log(tables.sort().join(", "));
  console.log(`clients: ${Array.isArray(clients) ? clients.length : 0}`);
  console.log(`package_events: ${Array.isArray(events) ? events.length : 0}`);
  if (Array.isArray(clients) && clients[0]) {
    console.log(`sample: ${clients[0].name}`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
