import { Hono } from "hono";
import { validateJson } from "../middleware/validate.js";
import { rateLimitAuth } from "../middleware/rateLimit.js";
import { registerSchema, loginSchema } from "../schema/auth.schema.js";
import { registerHandler, loginHandler } from "../handler/auth.handler.js";

export const authRoutes = new Hono();

authRoutes.post("/register", rateLimitAuth(), validateJson(registerSchema), async (c) => {
  const body = c.get("validatedBody") as unknown as { name: string; email: string; password: string };
  const out = await registerHandler(body);
  return c.json(out, 201);
});

authRoutes.post("/login", rateLimitAuth(), validateJson(loginSchema), async (c) => {
  const body = c.get("validatedBody") as unknown as { email: string; password: string };
  const out = await loginHandler(body);
  return c.json(out, 200);
});
