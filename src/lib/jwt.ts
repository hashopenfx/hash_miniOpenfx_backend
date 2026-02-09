import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { AppError } from "../middleware/errorHandler.js";

export type AccessTokenPayload = {
  sub: string; // userId
  email: string;
  name: string;
};

export function signAccessToken(payload: AccessTokenPayload): string {
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN_SECONDS
  });
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET);
    if (typeof decoded !== "object" || decoded === null) {
      throw new AppError(401, "UNAUTHORIZED", "Invalid token");
    }
    const { sub, email, name } = decoded as Record<string, unknown>;
    if (typeof sub !== "string" || typeof email !== "string" || typeof name !== "string") {
      throw new AppError(401, "UNAUTHORIZED", "Invalid token payload");
    }
    return { sub, email, name };
  } catch {
    throw new AppError(401, "UNAUTHORIZED", "Invalid or expired token");
  }
}
