import { and, desc, eq } from "drizzle-orm";
import { db } from "../db/client.js";
import { transactions, userBalances } from "../db/schema.js";
import { getPagination } from "../utils/pagination.js";

export async function getBalancesHandler(userId: string) {
  const rows = await db
    .select({
      currencyCode: userBalances.currencyCode,
      balance: userBalances.balance,
      updatedAt: userBalances.updatedAt
    })
    .from(userBalances)
    .where(eq(userBalances.userId, userId))
    .orderBy(userBalances.currencyCode);

  return { balances: rows };
}

export async function getTransactionsHandler(userId: string, pageRaw: unknown, limitRaw: unknown) {
  const { page, limit, offset } = getPagination(pageRaw, limitRaw);

  const rows = await db
    .select({
      id: transactions.id,
      userId: transactions.userId,
      fromCurrencyCode: transactions.fromCurrencyCode,
      toCurrencyCode: transactions.toCurrencyCode,
      fromAmount: transactions.fromAmount,
      toAmount: transactions.toAmount,
      rateUsed: transactions.rateUsed,
      quoteId: transactions.quoteId,
      createdAt: transactions.createdAt
    })
    .from(transactions)
    .where(and(eq(transactions.userId, userId)))
    .orderBy(desc(transactions.createdAt))
    .limit(limit)
    .offset(offset);

  return { page, limit, items: rows };
}
