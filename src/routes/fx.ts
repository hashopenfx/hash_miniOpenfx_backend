import { Hono } from "hono";
import { authMiddleware } from "../middleware/auth.js";
import { validateJson } from "../middleware/validate.js";
import { quoteSchema, executeSchema } from "../schema/fx.schema.js";
import { createQuoteHandler, executeFxHandler } from "../handler/fx.handler.js";
import type { CurrencyCode } from "../constants/currencies.js";
import { AppError } from "../middleware/errorHandler.js";
import { dec } from "../utils/decimal.js";

export const fxRoutes = new Hono();

fxRoutes.use("*", authMiddleware);

fxRoutes.post("/quote", validateJson(quoteSchema), async (c) => {

  const body = c.get("validatedBody") as {
    fromCurrencyCode: CurrencyCode;
    toCurrencyCode: CurrencyCode;
    fromAmount: string;
  };

  // Basic numeric sanity
  const amt = dec(body.fromAmount);
  if (!amt.isFinite() || amt.lte(0)) {
    throw new AppError(400, "BAD_REQUEST", "fromAmount must be a positive number");
  }

  const out = await createQuoteHandler(body);
  return c.json(out, 201);
});

fxRoutes.post("/execute", validateJson(executeSchema), async (c) => {
  const user = c.get("user");
  const body = c.get("validatedBody") as { quoteId: string };

  const out = await executeFxHandler(user.id, body);
  return c.json(out, 201);
});
