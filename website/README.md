# FinApp Website (PERN)

## Stack
- **PostgreSQL 16** (`docker-compose.yml`)
- **Express + Prisma** (`website/server`)
- **React 18 + Vite + Tailwind CSS + TanStack Query** (`website/client`)

## Local Setup

```bash
# 1. Start PostgreSQL
docker compose up -d

# 2. Server
cd website/server
cp .env.example .env
npm install
npx prisma migrate dev
npm run prisma:seed
npm run dev

# 3. Client (in a new terminal)
cd website/client
cp .env.example .env
npm install
npm run dev
```
