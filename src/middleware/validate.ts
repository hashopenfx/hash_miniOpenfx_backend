import type { Context, MiddlewareHandler } from "hono";
import type { ZodSchema } from "zod";
import { AppError } from "./errorHandler.js";

export function validateJson<T>(schema: ZodSchema<T>): MiddlewareHandler {
  return async (c: Context, next) => {
    let body: unknown;
    try {
      body = await c.req.json();
    } catch {
      throw new AppError(400, "BAD_REQUEST", "Invalid JSON body");
    }

    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      throw new AppError(400, "BAD_REQUEST", "Validation failed", parsed.error.flatten());
    }

    c.set("validatedBody", parsed.data as unknown);
    await next();
  };
}

declare module "hono" {
  interface ContextVariableMap {
    validatedBody: unknown;
  }
}
