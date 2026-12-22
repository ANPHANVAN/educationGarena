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

**Schema v2** (`20261207140000_schema_v2`) thay migration init. Database local đã áp init **không** migrate tiếp được. Chỉ trên DB dev của repo (`localhost:5433`, database `educational_arena` — không phải Postgres khác trên `:5432`):

```bash
pnpm --filter @educational-arena/shared build
pnpm --filter @educational-arena/api exec prisma migrate reset
```

Lệnh này xóa toàn bộ dữ liệu DB đó rồi áp baseline và seed lại (`teacher@demo.local` và `admin@demo.local` / `password123`, taxonomy Toán, khung `TN_THPT_TOAN_2025`, plan `free`).

| Service | URL |
|---------|-----|
| Web | http://localhost:3000 |
| API | http://localhost:3001/api/v1 |
| Health (live) | http://localhost:3001/api/health |
| Ready (DB+Redis) | http://localhost:3001/api/ready |
| Swagger UI | http://localhost:3001/api/docs |
| OpenAPI JSON | http://localhost:3001/api/docs-json |
| Mailpit | http://localhost:8025 |
| MinIO (optional) | `docker compose --profile files -f compose.yaml -f compose.dev.yaml up -d minio` → :9000 / :9001 |

### Mail và storage (dev)

`MailPort` gắn `SmtpMailAdapter` khi có `SMTP_HOST` (dev: Mailpit, xem mail ở http://localhost:8025); thiếu `SMTP_HOST` thì gắn `ConsoleMailAdapter` (log `to`, `subject`, độ dài body — không log nội dung).

Gửi mail thật qua Gmail (production MVP, xem `docs/architecture/stack.md`): bật xác minh 2 bước cho tài khoản Google, tạo App Password tại https://myaccount.google.com/apppasswords, rồi đặt `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=465` (hoặc `587`), `SMTP_USER=<địa chỉ Gmail>`, `SMTP_PASS=<App Password 16 ký tự>`, `MAIL_FROM` dùng chính địa chỉ đó. `SMTP_USER` và `SMTP_PASS` phải có cả hai hoặc bỏ trống cả hai (API từ chối khởi động nếu chỉ có một). Có credential thì cổng khác 465 bắt buộc STARTTLS trước khi gửi AUTH. Log `mail.driver` lúc khởi động có trường `auth` để biết đã bật xác thực hay chưa. Gmail thường giới hạn khoảng 500 thư/ngày.

`StoragePort` gắn `S3StorageAdapter` khi đủ `S3_ENDPOINT`, `S3_ACCESS_KEY`, `S3_SECRET_KEY` (dev: MinIO, bucket `S3_BUCKET` tự tạo lúc API khởi động); thiếu thì gắn `LoggingStorageAdapter` (log thao tác, không lưu gì, `presignGet` trả `log-only://…`). Ảnh đọc qua presigned URL 10 phút, bucket không public.

MinIO console: http://localhost:9001, đăng nhập `minioadmin` / `minioadmin` (giá trị trong `compose.yaml`), mở bucket `educational-arena` để xem file đã tải lên. Image MinIO không còn kéo được từ Docker Hub; `compose.yaml` ghim tag `RELEASE.2025-06-13T11-33-47Z`, máy chưa có image thì cần nguồn image khác.

### Tài khoản (dev)

- Seed: `teacher@demo.local` / `password123` (role `teacher`).
- Seed: `reviewer@demo.local` / `password123` (role `content_admin`, có `bank.review` để thử hàng đợi duyệt câu).
- Seed bank demo (Toán): 43 câu `system approved` (2 chủ đề × 3 mức × 6 MCQ, vài câu Đ/S và trả lời ngắn) + 1 ngữ liệu chung có 3 câu. Xem ở `/app/bank/inventory`.
- Tự đăng ký tại http://localhost:3000/register → role `student` + đồng ý ToS/Privacy (ghi `user_consents`, audit `identity.user.register`).
- Phiên đăng nhập: cookie httpOnly `SESSION_COOKIE_NAME`, dữ liệu trong Redis. Web đọc phiên ở server qua `GET /auth/me` (chuyển tiếp cookie).
- Mọi route API cần phiên trừ route gắn `@Public()`; quyền theo `@RequirePermissions(PERMISSIONS.*)`.
- Quên mật khẩu: http://localhost:3000/forgot-password → mail vào Mailpit http://localhost:8025 (cần `SMTP_HOST` trong `.env`, xem `.env.example`; thiếu thì API chỉ ghi log). Link dùng một lần, hết hạn sau `PASSWORD_RESET_TTL_SECONDS`; đặt lại xong mọi phiên cũ bị đăng xuất.
- Đăng nhập Google (tùy chọn): tạo OAuth client loại *Web application* trên Google Cloud Console, thêm Authorized redirect URI `http://localhost:3001/api/v1/auth/google/callback`, rồi điền `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` vào `apps/api/.env` và khởi động lại API. Thiếu hai biến này thì nút "Tiếp tục với Google" đưa về `/login` kèm thông báo chưa bật. Lần đầu đăng nhập: email Google đã xác minh trùng tài khoản có sẵn → tự liên kết; chưa có tài khoản → trang `/register/google` xin đồng ý ToS/Privacy rồi mới tạo (role `student`, không mật khẩu).
- Phân quyền trên UI: đăng nhập `admin@demo.local` / `password123` → Home → **Master data** (`/system/master-data`) → Người dùng / Vai trò / Quyền.
- API tương ứng: `GET /admin/users|roles|permissions` (+ `/:id`, `/:code`); cấp/thu cho user `POST /admin/users/:userId/roles` `{ roleCode }`, `DELETE /admin/users/:userId/roles/:roleCode`, tương tự `/permissions`; quyền của role `POST /admin/roles/:roleCode/permissions` `{ permissionCode }`, `DELETE /admin/roles/:roleCode/permissions/:permissionCode`. Cần `user.role.grant`; role `admin`, `admin.all` và sửa quyền của role cần `admin.all`. Phiên đang sống của người bị ảnh hưởng được cập nhật ngay.

## Workspace layout

```text
apps/web                 Next.js App Router
apps/api                 NestJS modular monolith + Prisma
  src/platform/          Kernel (config, logging, database, clock, mail, …)
  src/modules/           identity, taxonomy, settings, audit, files,
                         bank, blueprint, exam, delivery, result, entitlement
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

**Hiện tại:** M0 **done** · M1 Schema v2 **Approved** · đang làm [`M2` Identity shell](docs/plan/milestones/M2-identity-shell.md).

**Git:** Conventional Commits — `feat|fix|chore|docs|refactor|test(scope): …` (chi tiết [`engineering-bar.md`](docs/plan/engineering-bar.md) §8).

## Scripts

```bash
pnpm dev          # turbo parallel web + api
pnpm test         # vitest (shared + api)
pnpm build
pnpm lint
```
