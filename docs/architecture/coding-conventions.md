# Coding conventions

> **Status:** Accepted · 2026-12-02  
> Bar: [`../plan/engineering-bar.md`](../plan/engineering-bar.md) · Anatomy: [`module-anatomy.md`](./module-anatomy.md)

Áp dụng cho `apps/api`, `apps/web`, `packages/shared`. Agent đọc trước khi sửa code.

---

## Nest API — flat + DIP

- Mỗi bounded context = Nest **module** dưới `src/modules/<name>/` (platform kernel: `src/platform/`).  
- **Controller** chỉ HTTP: parse/validate input, gọi service, map status.  
- **Service** chứa orchestration/use-case; chỉ phụ thuộc **ports** + `shared`.  
- **Ports** = interface TypeScript (repository, store, clock, settings, audit, mail, storage, uow).  
- **Persistence / infra** = class implement port; wire trong `*.module.ts` (`provide` / `useClass`).  
- Không bắt buộc thư mục `domain/application/adapters` kiểu hexagonal đầy đủ.

### Cấm trong service nghiệp vụ

```ts
// ❌
constructor(private prisma: PrismaService) {}
process.env.SESSION_TTL
console.log(...)
if (user.roles.includes('teacher')) { ... }

// ✅
constructor(
  private readonly topics: TopicRepository,
  private readonly clock: ClockPort,
  private readonly settings: AppSettingsPort,
  @Inject(LOGGER) private readonly logger: LoggerService,
) {}
```

Authorize bằng **permission codes** (`PERMISSIONS.*`), không so role name (ADR-04).

### Import aliases (api)

ESM / `nodenext`: dùng Node subpath imports `#…` (không `@/`). Map trong `apps/api/package.json` `imports` + `tsconfig` `paths`. Specifier luôn kèm đuôi `.js`.

| Trường hợp | Cách import |
|------------|-------------|
| Cross vào `platform/` | `#platform/...` |
| Cross vào `modules/<other>/` | `#modules/<other>/...` |
| Trong cùng `modules/<name>/` hoặc cùng `platform/<area>/` | relative ngắn (`../`, `./`) |
| Shared monorepo | `@educational-arena/shared` |

```ts
// ✅ cross-boundary
import { PrismaService } from '#platform/database/prisma.service.js';
import { IdentityModule } from '#modules/identity/identity.module.js';

// ✅ nội bộ module
import { SessionService } from '../session.service.js';

// ❌ deep relative vượt boundary
import { PrismaService } from '../../../platform/database/prisma.service.js';
```

Web vẫn dùng `@/*` → `src/*` (Next). Không import `apps/web` ↔ `apps/api`.

---

## Shared package

- `packages/shared`: constants, Zod schemas, error codes, DTO types dùng chung.  
- Không import Nest/React/Prisma.  
- Mọi status/format/action audit mới → thêm constant trước khi hard-code string.

---

## Web (Next.js)

- Gọi API qua client tập trung (`lib/api` hoặc tương đương); credentials cookie. Base là `/api/v1`.  
- Config public qua env `NEXT_PUBLIC_*` một chỗ.  
- Menu/route guard theo **permissions** từ `/api/v1/auth/me`, không fork `/teacher/...` vs `/student/...`.

---

## Errors

- Ném `AppError` (code từ shared) trong service.  
- Global filter → HTTP body thống nhất; log unexpected một lần.  
- Không `catch` chỉ để log rồi rethrow không thêm ngữ cảnh.

---

## Data & migrations

- Schema thay đổi = Prisma **migration** (không coi `db push` là quy trình chính).
- Unique một phần (`users.email`, `classrooms.join_code`, `exam_deliveries.share_code` khi `deleted_at IS NULL`) nằm trong SQL migration. Prisma 6 không khai báo được `WHERE`. Nếu `migrate diff` đòi xóa `*_active_uidx`, giữ câu `CREATE UNIQUE INDEX ... WHERE deleted_at IS NULL`.  
  - Dev: `pnpm --filter @educational-arena/api prisma:migrate` → `prisma migrate dev`  
  - Deploy/CI: `pnpm --filter @educational-arena/api prisma:migrate:deploy` → `prisma migrate deploy`  
- Thời gian nghiệp vụ qua `ClockPort.now()` — không `new Date()` trong rule cần test freeze.

### TransactionPort (không `$transaction` trong service)

- Atomic multi-write: inject `TRANSACTION_PORT`, gọi **một** `tx.run(...)` ở service orchestration.  
- Nested `run` **join** tx đang mở (ALS) — service lồng không mở tx mới.  
- Trong `run`: chỉ DB work ngắn; không HTTP / mail / storage / await user.  
- Persistence **bắt buộc** lấy client qua `getTx() ?? this.prisma` (thường `private db()`). Gọi `this.prisma.*` trần khi đang trong `run` → write **ngoài** transaction (lạc connection).

```ts
// ✅ persistence
private db() {
  return getTx() ?? this.prisma;
}
await this.db().examVersion.update({ … });

// ❌ persistence — bỏ qua tx đang mở
await this.prisma.examVersion.update({ … });

// ❌ service nghiệp vụ
await this.prisma.$transaction(async (tx) => { … });
```

---

## Lint / format

- Prettier + ESLint (và oxlint nếu đã bật trong api).  
- CI fail khi lint/tsc/test fail.  
- Rule hướng tới: no-console trong `src/`; no-restricted-imports web↔api và service→prisma.

---

## Comments & docs

- Không comment narrating. Comment chỉ invariant / quyết định không rõ từ code.  
- Feature mới: cập nhật Swagger tags; slice Done khi trong `docs/plan/`.
