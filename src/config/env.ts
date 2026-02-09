import dotenv from "dotenv";
dotenv.config();

function required(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing required env var: ${name}`);
  return v;
}

function numberish(name: string, fallback: number): number {
  const v = process.env[name];
  if (!v) return fallback;
  const n = Number(v);
  if (!Number.isFinite(n)) return fallback;
  return n;
}

export const env = {
  PORT: numberish("PORT", 3000),
  NODE_ENV: process.env.NODE_ENV ?? "development",

  DATABASE_URL: required("DATABASE_URL"),

  JWT_SECRET: required("JWT_SECRET"),
  JWT_EXPIRES_IN_SECONDS: numberish("JWT_EXPIRES_IN_SECONDS", 3600),

  QUOTE_VALIDITY_SECONDS: numberish("QUOTE_VALIDITY_SECONDS", 15),
  RATE_UPDATE_INTERVAL_SECONDS: numberish("RATE_UPDATE_INTERVAL_SECONDS", 15),

  AUTH_RATE_LIMIT_WINDOW_MS: numberish("AUTH_RATE_LIMIT_WINDOW_MS", 60_000),
  AUTH_RATE_LIMIT_MAX: numberish("AUTH_RATE_LIMIT_MAX", 20)
};
