# Kiến trúc API

Nguồn sự thật: `docs/plan/engineering-bar.md`, `docs/architecture/coding-conventions.md`, `docs/architecture/module-anatomy.md`. Lệch các file đó thì dừng và hỏi user. Transaction/clock xem `.agents/rules/api-transaction-clock.md`.

## Lớp và phụ thuộc

```text
Controller → Service → Ports (interface) ← Persistence/Adapter (Prisma, Redis, MinIO, Mail)
```

- **Controller**: chỉ HTTP. Validate input (Zod schema từ `shared`), lấy user/session, gọi **một** method service, trả kết quả. Không `if` nghiệp vụ, không transaction.
- **Service**: use-case. Chỉ inject port qua token (`@Inject(TOPIC_REPOSITORY)`), `ClockPort`, `AppSettingsPort`, `LOGGER`, service public của module khác. Cấm `PrismaService`, `process.env`, `console.*`, `new Date()` cho rule nghiệp vụ.
- **Port**: interface + token `Symbol` trong `ports/`. Đặt tên theo nhu cầu nghiệp vụ (`findActiveByShareCode`), không lộ kiểu Prisma ra ngoài.
- **Persistence**: `persistence/prisma-<aggregate>.repository.ts`, implement port, `getTx() ?? this.prisma`. Map row Prisma → kiểu domain/shared tại đây.

## Layout module

```text
modules/<context>/
  <context>.module.ts   <context>.controller.ts   <context>.service.ts (+ .spec.ts)
  ports/   persistence/   dto/ (nếu không dùng Zod shared)
```

Hạ tầng không nghiệp vụ nằm ở `platform/`. Module mẫu: `modules/taxonomy`.

## Ranh giới import

- Cross boundary: `#platform/...`, `#modules/<other>/...`; trong cùng module: relative. Luôn đuôi `.js`.
- Module A không import `persistence/` hay `ports/` nội bộ của module B; dùng service được B `exports`.
- `packages/shared` không import Nest/Prisma/React. `apps/web` ↔ `apps/api` không import nhau.

## Lỗi, quyền, config

- Lỗi nghiệp vụ: `throw new AppError(ERROR_CODES.X, message, status)`; global filter lo HTTP body. Không `catch` chỉ để log rồi rethrow.
- Phân quyền theo `PERMISSIONS.*` + guard `@RequirePermissions`, không so tên role.
- Env tĩnh qua `ConfigService`; cờ đổi runtime qua `AppSettingsPort`; quyền theo gói qua `entitlement`.
- Hành động nhạy (settings, role/permission, khóa đề...) ghi `AuditPort` với action code trong `shared`.

## Pattern và abstraction

- Abstraction chỉ khi có lý do đổi impl hoặc cần fake trong test. Không thêm lớp "cho đẹp".
- Thêm Strategy/Factory/Specification/... phải báo user: tên pattern, chỗ dùng, vấn đề giải quyết, vì sao không làm đơn giản hơn. Cấm mặc định: CQRS/Event Sourcing, Mediator, GenericRepository.

## Test

Rule nghiệp vụ (chấm, validate, khóa, permission) có `*.spec.ts` cạnh code, test service bằng fake port và `FakeClock`, mock bằng `vi.fn()`.

## Nợ hiện tại

`identity/auth/auth.service.ts` inject `PrismaService` trực tiếp, vi phạm rule trên. Khi sửa file này, chuyển truy vấn sang `UserAccessRepository` thay vì nhân rộng cách làm đó.
