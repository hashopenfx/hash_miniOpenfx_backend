import { eq } from "drizzle-orm";
import { db } from "../db/client.js";
import { users } from "../db/schema.js";
import { AppError } from "../middleware/errorHandler.js";
import { hashPassword, verifyPassword } from "../lib/password.js";
import { signAccessToken } from "../lib/jwt.js";

export async function registerHandler(input: { name: string; email: string; password: string }) {
  const existing = await db.select({ id: users.id }).from(users).where(eq(users.email, input.email)).limit(1);
  if (existing.length > 0) {
    throw new AppError(409, "CONFLICT", "Email already registered");
  }

  const passwordHash = await hashPassword(input.password);

  const [u] = await db
    .insert(users)
    .values({
      name: input.name,
      email: input.email,
      passwordHash
    })
    .returning({ id: users.id, name: users.name, email: users.email });

  return { user: u };
}

export async function loginHandler(input: { email: string; password: string }) {
  const found = await db
    .select({ id: users.id, name: users.name, email: users.email, passwordHash: users.passwordHash })
    .from(users)
    .where(eq(users.email, input.email))
    .limit(1);

  if (found.length === 0) throw new AppError(401, "UNAUTHORIZED", "Invalid email or password");

  const u = found[0];
  const ok = await verifyPassword(input.password, u.passwordHash);
  if (!ok) throw new AppError(401, "UNAUTHORIZED", "Invalid email or password");

  const token = signAccessToken({ sub: u.id, email: u.email, name: u.name });
  return { token, user: { id: u.id, name: u.name, email: u.email } };
}
