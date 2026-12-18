# Tech stack — bước 2

> **Status:** Accepted · 2026-12-01  
> Bám: [`00-overview.md`](./00-overview.md) · ADR [`adr/`](./adr/) · BA [`../BA/BA chốt/`](../BA%20chốt/00-Muc-luc.md)  
> Plan: [`../Agent chat/00-Plan-tong-tu-BA-den-code.md`](../Agent%20chat/00-Plan-tong-tu-BA-den-code.md)

Nguyên tắc: stack team 2 + agent ship nhanh; **không** microservice nghiệp vụ; topology compose đã chốt ADR-01/05.

---

## 1. Tóm tắt một trang

| Lớp | Chọn |
|-----|------|
| Repo | **pnpm monorepo** + **Turborepo** — `apps/web`, `apps/api`, `packages/shared` |
| Runtime | **Node.js 26 LTS** |
| Frontend | **Next.js** (App Router) · Tailwind · **shadcn/ui** · RHF + Zod · TanStack Table · KaTeX |
| i18n | **`vi` mặc định** + `en` (UI); nội dung đề theo DB |
| Backend | **NestJS** modular monolith · **REST** |
| ORM / DB | **Prisma** + **PostgreSQL** |
| Cache / session | **Redis** (session store; OTP/rate-limit sau) |
| Files | **MinIO** + AWS S3 SDK (presign) — ADR-05 |
| Auth | Email/password + **Google OAuth** · **Passport** · cookie **httpOnly** · session **Redis** · **PermissionGuard** |
| Mail | `MailService` · **Mailpit** (dev) · **Gmail SMTP** App Password (prod MVP) · **magic link** quên mật khẩu |
| Proxy prod | **Nginx** (TLS + reverse proxy) |
| Deploy | `compose.yaml` + `compose.dev.yaml` / `compose.prod.yaml` |
| CI | **GitHub Actions** |
| Test | **Vitest** sớm (kể cả backend unit) · Playwright khi có CBT (**M5**) |

---

## 2. Tổ chức source (monorepo)

```text
educationalArena/
├── apps/
│   ├── web/                 # Next.js
│   └── api/                 # NestJS
├── packages/
│   └── shared/              # Zod schemas, permission codes, DTO types (không React/Nest)
├── pnpm-workspace.yaml
├── turbo.json
├── compose.yaml
├── compose.dev.yaml
├── compose.prod.yaml
├── .github/workflows/
└── docs/
```

**Ranh giới import**

- `web` → `shared` · `api` → `shared` · `web` ⟷ `api` chỉ qua **HTTP**.  
- Cấm import chéo `apps/web` ↔ `apps/api` (ESLint `no-restricted-imports`).  
- Tách polyrepo sau được nếu giữ ranh giới này; `shared` khi đó → package npm private.

**Turborepo:** orchestrate `dev` / `build` / `lint` / `test` (parallel + cache CI).  
Hot reload = `next dev` / `nest start:dev` (ví dụ `turbo run dev --parallel`) — Turbo **không** thay watch mode.

---

## 3. Frontend (`apps/web`)

| Mục | Chọn | Ghi chú |
|-----|------|---------|
| Framework | Next.js App Router | `/app/*` theo BA `13`; CBT + authoring cùng app |
| UI | Tailwind + shadcn/ui | Không Ant Design P0 (tránh hai design system) |
| Design | Token + quy ước UI | [`../design/DESIGN.md`](../design/DESIGN.md) · Be Vietnam Pro · chỉ giao diện sáng (MVP) |
| Form | react-hook-form + Zod | Schema trùng `packages/shared` khi được |
| Table | TanStack Table | Tồn kho, DS câu, DS đề |
| Toán | KaTeX (+ MathLive / toolbar khi nhập công thức) | Stem / đáp án |
| i18n | next-intl (hoặc tương đương) | Default locale `vi` |
| Auth phía FE | Cookie session same-site; gọi API kèm credentials | Guard menu theo permission (ADR-04) |

---

## 4. Backend (`apps/api`)

Module map ADR / overview:

```text
identity/ · taxonomy/ · bank/ · blueprint/
exam/ · delivery/ · result/ · files/ · entitlement/
```

| Mục | Chọn |
|-----|------|
| Framework | NestJS |
| API | REST `/api/v1` + **Swagger UI** (`@nestjs/swagger` v12 ESM) tại `/api/docs`. `/api/health` và `/api/ready` không version |
| ORM | Prisma · PostgreSQL (`jsonb` snapshot, feature_flags) |
| Files | Module Files → S3 API MinIO |
| Validate | Zod (`shared`) + pipe/DTO Nest |
| Unit test | Vitest — guard, normalize đáp án, validate blueprint, pure domain |

Aggregate tồn kho / matrix phức tạp: Prisma trước; được phép `$queryRaw` khi cần.

---

## 5. Auth & mail (làm rõ ADR-02)

**Chọn trong bước 2:** session cookie **httpOnly** (không JWT access làm cơ chế chính P0).

| Khía cạnh | Quyết định |
|-----------|------------|
| Credential | Email + password (argon2/bcrypt) |
| OAuth | **Google** (Passport strategy / arctic) — map profile → `users` + role mặc định |
| Session | Id trong cookie · payload trên **Redis** (TTL) |
| Authorization | `PermissionGuard` theo permission code — không `if (role === …)` |
| Quên mật khẩu | **Magic link** qua mail (token Redis TTL); không bắt buộc OTP số |
| OTP số | Không P0 bắt buộc; Redis + Mail sẵn nếu thêm sau |
| Verify email | Làm trong slice Auth (mail) |

Libs: Passport + strategies, cookie-parser, argon2/bcrypt — **không** Clerk/Auth0 P0.  
“Tự viết luồng” = sở hữu session + RBAC; không tự implement OAuth/crypto protocol.

---

## 6. Compose & môi trường

```text
docker compose
├── web                 # Next
├── api                 # Nest
├── postgres
├── redis
├── minio
├── mailpit             # chỉ dev (UI mail giả)
└── nginx               # chủ yếu prod (TLS + proxy → web/api)
```

| | Dev | Production |
|--|-----|------------|
| File | `compose.yaml` + `compose.dev.yaml` | `compose.yaml` + `compose.prod.yaml` |
| App | Bind mount `apps/*` + `packages/shared`; hot reload | Multi-stage image; không mount source |
| Build context | Root monorepo (workspace + shared) | Root monorepo |
| Mail | Mailpit | Gmail SMTP (App Password) qua env |
| Secret | `.env` / `.env.dev` (không commit) | `.env.prod` / secrets trên host |
| Proxy | Port thẳng hoặc nginx mỏng | **Nginx** terminate TLS |

Lệnh hướng:  
`docker compose -f compose.yaml -f compose.dev.yaml up --build`  
`docker compose -f compose.yaml -f compose.prod.yaml up -d --build`

---

## 7. CI / chất lượng

**GitHub Actions**

- PR: lint · `tsc` · Vitest  
- `main`: build image `web` / `api` · (optional) deploy compose lên VPS  

ESLint + Prettier + engines Node 26.

---

## 8. Ngoài scope stack (cố ý)

- K8s, microservice nghiệp vụ, event bus  
- Casbin/OPA, tRPC/BFF sớm  
- Ant Design / MUI song song shadcn  
- ESP (Resend/SES) bắt buộc ngày 1 — đổi sau qua `MailService`  
- Playwright E2E trước khi có CBT (**M5**)  

---

## 9. Done bước 2

- [x] Repo / runtime / FE / BE / ORM  
- [x] Auth cookie + Redis session + Google OAuth + magic link mail *(chọn stack; **implement M2**)*  
- [x] Compose dev/prod · Nginx · Redis · MinIO · Mailpit/Gmail  
- [x] CI + Vitest  
- [x] Sang **bước 3** — init source (scaffold chạy được + seed mỏng) · 2026-12-01
- [x] Sang **bước 4** — [`../plan/`](../plan/README.md) · 2026-12-02
