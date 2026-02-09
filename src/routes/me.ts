import { Hono } from "hono";
import { authMiddleware } from "../middleware/auth.js";
import { getBalancesHandler, getTransactionsHandler } from "../handler/me.handler.js";
import { validateJson } from "../middleware/validate.js";
import { fundBalanceSchema } from "../schema/balance.schema.js";
import { fundBalanceHandler } from "../handler/balance.handler.js";

export const meRoutes = new Hono();

meRoutes.use("*", authMiddleware);

meRoutes.get("/balances", async (c) => {
  const user = c.get("user");
  const out = await getBalancesHandler(user.id);
  return c.json(out, 200);
});

meRoutes.get("/transactions", async (c) => {
  const user = c.get("user");
  const { page, limit } = c.req.query();
  const out = await getTransactionsHandler(user.id, page, limit);
  return c.json(out, 200);
});

meRoutes.post("/balances/fund", validateJson(fundBalanceSchema), async (c) => {
  const user = c.get("user");
  const body = c.get("validatedBody") as { currencyCode: string; amount: string };

  const out = await fundBalanceHandler(user.id, body);
  return c.json(out, 200);
});
