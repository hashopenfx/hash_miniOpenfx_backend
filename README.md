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
