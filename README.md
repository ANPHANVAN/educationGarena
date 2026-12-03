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
pnpm --filter @educational-arena/api prisma:migrate
pnpm --filter @educational-arena/api prisma:seed
pnpm dev
```

### Database migrations

| Môi trường | Lệnh | Ghi chú |
|------------|------|---------|
| Dev | `pnpm --filter @educational-arena/api prisma:migrate` | `prisma migrate dev` — tạo/áp dụng migration, interactive |
| Deploy / CI | `pnpm --filter @educational-arena/api prisma:migrate:deploy` | `prisma migrate deploy` — chỉ áp dụng đã commit |
| Không dùng | `prisma db push` | Không phải quy trình chính (trừ prototype throwaway) |

| Service | URL |
|---------|-----|
| Web | http://localhost:3000 |
| API | http://localhost:3001/api |
| Health (live) | http://localhost:3001/api/health |
| Ready (DB+Redis) | http://localhost:3001/api/ready |
| Swagger UI | http://localhost:3001/api/docs |
| OpenAPI JSON | http://localhost:3001/api/docs-json |
| Mailpit | http://localhost:8025 |
| MinIO (optional) | `docker compose --profile files -f compose.yaml -f compose.dev.yaml up -d minio` → :9000 / :9001 |

### Dummy login

- Email: `teacher@demo.local`
- Password: `password123`

## Workspace layout

```text
apps/web                 Next.js App Router
apps/api                 NestJS modular monolith + Prisma
  src/platform/          Kernel (database, health, …)
  src/modules/           Bounded contexts (identity, taxonomy, …)
packages/shared          Zod schemas + permission codes
```

Import rules: `web` → `shared`, `api` → `shared`, `web` ⟷ `api` only via HTTP (enforced by ESLint/oxlint).

## Docs (bắt buộc trước khi code feature)

| Doc | Nội dung |
|-----|----------|
| [`docs/plan/README.md`](docs/plan/README.md) | Milestone đang làm + slices |
| [`docs/plan/engineering-bar.md`](docs/plan/engineering-bar.md) | DIP, pattern disclose, cấu hình, Conventional Commits |
| [`docs/architecture/coding-conventions.md`](docs/architecture/coding-conventions.md) | Quy ước Nest-flat |
| [`docs/architecture/module-anatomy.md`](docs/architecture/module-anatomy.md) | Cấu trúc module |
| [`docs/BA/BA chốt/`](docs/BA/BA%20chốt/00-Muc-luc.md) | SoT nghiệp vụ |

**Hiện tại:** M0 Platform kernel — tiếp [`M0.4`](docs/plan/slices/M0.4-taxonomy-sample-module.md) (M0.3 TransactionPort/Clock/DB lifecycle **done**).  
**Gate:** M1 Schema v2 + Audit phải **Approved** trước Bank/Exam.

**Git:** Conventional Commits — `feat|fix|chore|docs|refactor|test(scope): …` (chi tiết [`engineering-bar.md`](docs/plan/engineering-bar.md) §8).

## Scripts

```bash
pnpm dev          # turbo parallel web + api
pnpm test         # vitest (shared + api)
pnpm build
pnpm lint
```
