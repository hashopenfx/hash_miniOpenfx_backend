import { eq } from "drizzle-orm";
import { db, pool } from "./client.js";
import { users, userBalances } from "./schema.js";
import { hashPassword } from "../lib/password";
import { toDecimalString } from "../utils/decimal";

async function main() {
  const email = "demo@example.com";
  const password = "demo12345";
  const name = "Demo User";

  const existing = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (existing.length > 0) {
    // eslint-disable-next-line no-console
    console.log("ℹDemo user already exists:", email);
    await pool.end();
    return;
  }

  const passwordHash = await hashPassword(password);

  const [u] = await db
    .insert(users)
    .values({
      name,
      email,
      passwordHash
    })
    .returning({ id: users.id, name: users.name, email: users.email });

  await db.insert(userBalances).values([
    { userId: u.id, currencyCode: "USD", balance: toDecimalString("1000") },
    { userId: u.id, currencyCode: "EUR", balance: toDecimalString("500") },
    { userId: u.id, currencyCode: "INR", balance: toDecimalString("50000") }
  ]);

  // eslint-disable-next-line no-console
  console.log("Seeded demo user:");
  // eslint-disable-next-line no-console
  console.log({ email, password, userId: u.id });
  await pool.end();
}

main().catch(async (err) => {
  // eslint-disable-next-line no-console
  console.error("Seed failed", err);
  await pool.end();
  process.exit(1);
});
