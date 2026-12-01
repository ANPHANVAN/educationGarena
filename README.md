# Educational Arena

Monorepo init (bước 3): Next.js (`apps/web`) + NestJS (`apps/api`) + shared Zod/permissions (`packages/shared`).

## Prerequisites

- Node.js **26** (see `.nvmrc`)
- pnpm 12+
- Docker (Postgres, Redis, Mailpit; MinIO optional)

## Quick start

```bash
nvm use          # Node 26
pnpm install
pnpm approve-builds --all -y   # lần đầu: argon2 + prisma native builds

# Infra (Postgres host port 5433 — tránh đụng Postgres local :5432)
docker compose -f compose.yaml -f compose.dev.yaml up -d postgres redis mailpit

cp .env.example .env
cp .env.example apps/api/.env

pnpm --filter @educational-arena/shared build
pnpm --filter @educational-arena/api exec prisma migrate dev
pnpm --filter @educational-arena/api prisma:seed
pnpm dev
```

| Service | URL |
|---------|-----|
| Web | http://localhost:3000 |
| API | http://localhost:3001/api |
| Swagger UI | http://localhost:3001/api/docs |
| OpenAPI JSON | http://localhost:3001/api/docs-json |
| Mailpit | http://localhost:8025 |
| MinIO (optional) | `docker compose --profile files -f compose.yaml -f compose.dev.yaml up -d minio` → :9000 / :9001 |

### Dummy login

- Email: `teacher@demo.local`
- Password: `password123`

## Workspace layout

```text
apps/web          Next.js App Router
apps/api          NestJS modular monolith + Prisma
packages/shared   Zod schemas + permission codes
```

Import rules: `web` → `shared`, `api` → `shared`, `web` ⟷ `api` only via HTTP.

## Scripts

```bash
pnpm dev          # turbo parallel web + api
pnpm test         # vitest (shared + api)
pnpm build
pnpm lint
```
