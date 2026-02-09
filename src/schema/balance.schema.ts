import { z } from "zod";
import { SUPPORTED_CURRENCIES } from "../constants/currencies.js";

const currency = z.enum(SUPPORTED_CURRENCIES);

export const fundBalanceSchema = z.object({
  currencyCode: currency,
  amount: z.union([z.string(), z.number()]).transform((v) => String(v))
});
