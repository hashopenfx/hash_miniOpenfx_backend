# FX Transactions Sample Backend

Node.js + TypeScript backend that supports:
- User auth (register/login) with JWT access token
- Per-user balances in multiple currencies
- FX quotes valid for 15 seconds (stored in DB)
- FX conversion transactions using locked quote rate (atomic DB transaction)
- Transaction history + balances

## Tech
- Hono (HTTP)
- Drizzle ORM + PostgreSQL
- Zod validation
- dotenv config
- JWT auth
- bcrypt password hashing

---

## 1) Setup

### Prereqs
- Node.js 18+
- pnpm
- PostgreSQL

### Install
```bash
pnpm install
pnpm dev
```

### Env file:
```
PORT=3000
NODE_ENV=development
DATABASE_URL=postgres://fx_app:openfx@localhost:5432/fx_sample

JWT_SECRET=ertybhzawqqxcvbnmlkknnuiopqwertyuioplmnbvcxzawertgfdfghjk
JWT_EXPIRES_IN_SECONDS=3600

# FX / Quotes
QUOTE_VALIDITY_SECONDS=15
RATE_UPDATE_INTERVAL_SECONDS=15

# Rate limiting (auth endpoints)
AUTH_RATE_LIMIT_WINDOW_MS=60000
AUTH_RATE_LIMIT_MAX=20
```