import { sql } from "drizzle-orm";
import { db } from "../db/client.js";
import { userBalances } from "../db/schema.js";
import { AppError } from "../middleware/errorHandler.js";
import { add, dec, toDecimalString } from "../utils/decimal.js";
import { now } from "../utils/time.js";

export async function fundBalanceHandler(userId: string, input: { currencyCode: string; amount: string }) {
  const amt = dec(input.amount);

  if (!amt.isFinite() || amt.lte(0)) {
    throw new AppError(400, "BAD_REQUEST", "amount must be a positive number");
  }

  const amount = toDecimalString(input.amount);

  // Upsert balance
  await db
    .insert(userBalances)
    .values({
      userId,
      currencyCode: input.currencyCode,
      balance: amount,
      updatedAt: now()
    })
    .onConflictDoUpdate({
      target: [userBalances.userId, userBalances.currencyCode],
      set: {
        balance: sql`${userBalances.balance} + ${amount}`,
        updatedAt: now()
      }
    });

  return { ok: true };
}
