import type { MiddlewareHandler } from "hono";
import { env } from "../config/env.js";
import { AppError } from "./errorHandler.js";

type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();

export function rateLimitAuth(): MiddlewareHandler {
  const windowMs = env.AUTH_RATE_LIMIT_WINDOW_MS;
  const max = env.AUTH_RATE_LIMIT_MAX;

  return async (c, next) => {
    const ip =
      c.req.header("x-forwarded-for")?.split(",")[0]?.trim() ||
      c.req.header("x-real-ip") ||
      "unknown";

    const key = `auth:${ip}`;
    const now = Date.now();

    let bucket = buckets.get(key);
    if (!bucket || bucket.resetAt <= now) {
      bucket = { count: 0, resetAt: now + windowMs };
      buckets.set(key, bucket);
    }

    bucket.count += 1;

    if (bucket.count > max) {
      const retryAfterSeconds = Math.ceil((bucket.resetAt - now) / 1000);
      c.header("Retry-After", String(retryAfterSeconds));
      throw new AppError(429, "FORBIDDEN", "Too many requests. Please retry later.");
    }

    await next();
  };
}
