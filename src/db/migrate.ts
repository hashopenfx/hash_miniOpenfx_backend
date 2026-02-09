import { migrate } from "drizzle-orm/node-postgres/migrator";
import { db, pool } from "./client.js";

async function main() {
  await migrate(db, { migrationsFolder: "drizzle" });
  // eslint-disable-next-line no-console
  console.log("Migrations applied");
  await pool.end();
}

main().catch(async (err) => {
  // eslint-disable-next-line no-console
  console.error("Migration failed", err);
  await pool.end();
  process.exit(1);
});