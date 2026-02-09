import { and, eq, sql } from "drizzle-orm";
import { db } from "../db/client.js";
import { quotes, transactions, userBalances } from "../db/schema.js";
import { fxRatesService } from "../lib/fxRates.service.js";
import { AppError } from "../middleware/errorHandler.js";
import { addSeconds, isExpired, now } from "../utils/time.js";
import { add, gte, mul, sub, toDecimalString } from "../utils/decimal.js";
import type { CurrencyCode } from "../constants/currencies.js";
import { env } from "../config/env.js";

export async function createQuoteHandler(input: {
  fromCurrencyCode: CurrencyCode;
  toCurrencyCode: CurrencyCode;
  fromAmount: string;
}) {
  const rateNum = fxRatesService.getRate(input.fromCurrencyCode, input.toCurrencyCode);

  // Store as decimal strings (avoid float issues)
  const rate = toDecimalString(rateNum.toString());
  const fromAmount = toDecimalString(input.fromAmount);
  const toAmount = mul(fromAmount, rate);

  const createdAt = now();
  const expiresAt = addSeconds(createdAt, env.QUOTE_VALIDITY_SECONDS);

  const [q] = await db
    .insert(quotes)
    .values({
      fromCurrencyCode: input.fromCurrencyCode,
      toCurrencyCode: input.toCurrencyCode,
      rate,
      fromAmount,
      toAmount,
      expiresAt,
      createdAt
    })
    .returning({
      quoteId: quotes.id,
      rate: quotes.rate,
      fromAmount: quotes.fromAmount,
      toAmount: quotes.toAmount,
      expiresAt: quotes.expiresAt
    });

  return q;
}

export async function executeFxHandler(userId: string, input: { quoteId: string }) {
  const found = await db
    .select({
      id: quotes.id,
      fromCurrencyCode: quotes.fromCurrencyCode,
      toCurrencyCode: quotes.toCurrencyCode,
      rate: quotes.rate,
      fromAmount: quotes.fromAmount,
      toAmount: quotes.toAmount,
      expiresAt: quotes.expiresAt,
      createdAt: quotes.createdAt
    })
    .from(quotes)
    .where(eq(quotes.id, input.quoteId))
    .limit(1);

  if (found.length === 0) throw new AppError(404, "NOT_FOUND", "Quote not found");

  const q = found[0];
  if (isExpired(q.expiresAt)) throw new AppError(400, "BAD_REQUEST", "Quote expired");

  // Atomic balance update + transaction insert
  const result = await db.transaction(async (tx) => {
    // lock user's from-balance row (if exists)
    const fromBalRows = await tx.execute(sql`
      SELECT id, balance
      FROM user_balances
      WHERE user_id = ${userId} AND currency_code = ${q.fromCurrencyCode}
      FOR UPDATE
    `);

    const fromBal = fromBalRows.rows[0] as { id: string; balance: string } | undefined;
    const currentFrom = fromBal?.balance ?? "0";
    const requiredFrom = q.fromAmount;

    if (!gte(currentFrom, requiredFrom)) {
      throw new AppError(400, "BAD_REQUEST", "Insufficient balance");
    }

    if (fromBal) {
      const newFrom = sub(currentFrom, requiredFrom);
      if (!gte(newFrom, "0")) throw new AppError(400, "BAD_REQUEST", "Insufficient balance");

      await tx
        .update(userBalances)
        .set({ balance: newFrom, updatedAt: now() })
        .where(eq(userBalances.id, fromBal.id));
    } else {
      throw new AppError(400, "BAD_REQUEST", "Insufficient balance");
    }

    const toBalRows = await tx.execute(sql`
      SELECT id, balance
      FROM user_balances
      WHERE user_id = ${userId} AND currency_code = ${q.toCurrencyCode}
      FOR UPDATE
    `);

    const toBal = toBalRows.rows[0] as { id: string; balance: string } | undefined;
    const currentTo = toBal?.balance ?? "0";
    const credit = q.toAmount;
    const newTo = add(currentTo, credit);

    if (toBal) {
      await tx
        .update(userBalances)
        .set({ balance: newTo, updatedAt: now() })
        .where(eq(userBalances.id, toBal.id));
    } else {
      await tx.insert(userBalances).values({
        userId,
        currencyCode: q.toCurrencyCode,
        balance: newTo,
        updatedAt: now()
      });
    }

    const [t] = await tx
      .insert(transactions)
      .values({
        userId,
        fromCurrencyCode: q.fromCurrencyCode,
        toCurrencyCode: q.toCurrencyCode,
        fromAmount: q.fromAmount,
        toAmount: q.toAmount,
        rateUsed: q.rate,
        quoteId: q.id
      })
      .returning({
        transactionId: transactions.id,
        userId: transactions.userId,
        fromCurrencyCode: transactions.fromCurrencyCode,
        toCurrencyCode: transactions.toCurrencyCode,
        fromAmount: transactions.fromAmount,
        toAmount: transactions.toAmount,
        rateUsed: transactions.rateUsed,
        quoteId: transactions.quoteId,
        createdAt: transactions.createdAt
      });

    return t;
  });

  return result;
}
