import type { MiddlewareHandler } from "hono";
import { AppError } from "./errorHandler.js";
import { verifyAccessToken } from "../lib/jwt";

export const authMiddleware: MiddlewareHandler = async (c, next) => {
  const header = c.req.header("authorization") ?? "";
  const [type, token] = header.split(" ");

  if (type !== "Bearer" || !token) {
    throw new AppError(401, "UNAUTHORIZED", "Missing or invalid Authorization header");
  }

  const payload = verifyAccessToken(token);
  c.set("user", { id: payload.sub, email: payload.email, name: payload.name });

  await next();
};
