import { z } from "zod";
import { SUPPORTED_CURRENCIES } from "../constants/currencies.js";

const currency = z.enum(SUPPORTED_CURRENCIES);

export const quoteSchema = z
  .object({
    fromCurrencyCode: currency,
    toCurrencyCode: currency,
    fromAmount: z.union([z.string(), z.number()]).transform((v) => String(v))
  })
  .refine((v) => v.fromCurrencyCode !== v.toCurrencyCode, {
    message: "fromCurrencyCode and toCurrencyCode must be different",
    path: ["toCurrencyCode"]
  });

export const executeSchema = z.object({
  quoteId: z.string().uuid()
});
