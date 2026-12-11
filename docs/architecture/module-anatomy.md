# Module anatomy (Nest-flat + DIP)

> **Status:** Accepted · 2026-12-02  
> Module mẫu M0: **taxonomy** (refactor chứng minh layout này)

---

## Layout chuẩn

```text
modules/<context>/
  <context>.module.ts
  <context>.controller.ts       # optional nếu chỉ internal
  <context>.service.ts          # use-cases
  <context>.service.spec.ts     # fake ports
  dto/                          # HTTP input/output (hoặc Zod shared)
  ports/
    <aggregate>.repository.ts   # interface
    …                           # ports chỉ thuộc context này
  persistence/
    prisma-<aggregate>.repository.ts
```

Platform (không phải nghiệp vụ đề/câu):

```text
platform/
  config/
  logging/
  errors/
  database/          # PrismaModule, TransactionPort, tx-context (ALS), PrismaTransactionAdapter
  health/            # GET /api/health (live), GET /api/ready (DB + Redis); không nằm trong /v1
  clock/             # ClockPort + SystemClock (+ FakeClock test helper)
```

Cross-cutting nghiệp vụ nền:

```text
modules/settings/    # AppSettingsPort + SettingsService (ghi kèm audit)
modules/files/       # StoragePort
modules/audit/       # AuditPort + Prisma adapter (append-only)
# mail: platform/mail
```

---

## Wiring DI (ví dụ)

```ts
import { IdentityModule } from '#modules/identity/identity.module.js';

@Module({
  imports: [IdentityModule],
  controllers: [TaxonomyController],
  providers: [
    TaxonomyService,
    { provide: TOPIC_REPOSITORY, useClass: PrismaTopicRepository },
  ],
  exports: [TaxonomyService],
})
export class TaxonomyModule {}
```

Cross-boundary import dùng `#platform/*` / `#modules/*` (xem coding-conventions). Trong cùng module giữ relative.

Token: `Symbol` hoặc string const/`InjectionToken` rõ ràng; tránh circular barrel trong feature (Nest skill).

---

## Ranh giới import

| From → To | OK? |
|-----------|-----|
| controller → service | ✓ |
| service → ports (interfaces) | ✓ |
| persistence → PrismaModule | ✓ |
| service → persistence class | ✗ |
| module A service → module B persistence | ✗ (qua API public của B / shared kernel mỏng) |
| web → api source | ✗ |

Module map nghiệp vụ (ADR overview): `identity` · `taxonomy` · `bank` · `blueprint` · `exam` · `delivery` · `result` · `files` · `entitlement` · `settings`.

---

## Module mẫu — Taxonomy (M0 Done khi)

- List subjects/topics qua service + `TopicRepository` port.  
- Unit test service với fake repo + `ClockPort` (nếu đụng time).  
- Controller mỏng; không Prisma trong service.  
- Các module shell (`bank`, …) chỉ cần `*.module.ts` rỗng/export placeholder sau khi layout ổn.
