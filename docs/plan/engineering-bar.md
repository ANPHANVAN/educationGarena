# Engineering bar — linh hồn kỹ thuật

> **Status:** Accepted · 2026-12-02  
> Audience: human mid/senior + coding agents  
> Liên quan: [`coding-conventions.md`](../architecture/coding-conventions.md) · [`module-anatomy.md`](../architecture/module-anatomy.md)

Mục tiêu: hệ thống **phát triển dài hạn**, không tối ưu “demo xong bỏ”. Agent phải tuân thủ; lệch = dừng và hỏi user.

---

## 1. Nguyên tắc

1. **Nền trước feature** — M0 kernel xong mới M1 schema; schema Approved mới M2+ nghiệp vụ.  
2. **Schema chốt trước khi code Bank/Exam** — task sau chỉ triển khai, không vừa làm vừa nghĩ bảng.  
3. **Cắt dọc sau M1** — mỗi slice feature = contract + service + port impl + UI (không backend-full rồi UI).  
4. **DIP nhẹ, Nest-flat** — Service không phụ thuộc Controller; không phụ thuộc Prisma/Redis/MinIO/SMTP trực tiếp.  
5. **Đơn giản đúng chỗ** — abstraction khi có ≥1 lý do đổi impl hoặc test; không layers cho vui.  
6. **Pattern phải disclose** — xem §3.

---

## 2. Dependency rules

```text
Controller  →  Service (application)
Service     →  Ports (interfaces) + shared constants/schemas
Ports       ←  Persistence / Redis / MinIO / Mail / Clock  (adapters)
```

| Được | Không được |
|------|------------|
| Service inject `TopicRepository`, `ClockPort`, `AppSettingsPort` | Service `import { PrismaClient }` / gọi `prisma.*` |
| Adapter implement port, đăng ký DI trong module | Controller chứa business rule / transaction |
| `packages/shared` cho codes + Zod dùng chung FE/BE | `apps/web` import `apps/api` hoặc ngược lại |
| Static env qua `ConfigService` | `process.env` trong feature service |
| Dynamic flags qua `AppSettingsPort` | `if (process.env.ENABLE_PAYWALL)` cho nghiệp vụ |
| `LoggerService` qua token DI | `console.log` trong `src/` |

---

## 3. Design Pattern — bắt buộc báo user

Trước khi thêm pattern vào code, agent/dev **phải báo** (chat hoặc mô tả PR):

- Tên pattern  
- File / module áp dụng  
- Vấn đề giải quyết  
- Phương án không dùng pattern (vì sao kém hơn)

### Whitelist (cân nhắc khi đúng case)

| Pattern | Case hợp lệ |
|---------|-------------|
| Adapter | Prisma, MinIO, Mail, Logger impl, Session Redis |
| Repository | Persist aggregate qua port |
| Unit of Work / TransactionPort | Nhiều write atomic (vd. lock đề + snapshot) |
| Strategy | Score policy theo format; shuffle |
| Factory | Tạo question theo format; tạo version từ matrix vs fixed |
| Specification | Filter inventory / validate blueprint (khi rule phức tạp) |
| Facade | Application service mỏng orchestrate use-case |

### Cấm mặc định (cần lý do mạnh + báo)

CQRS + Event Sourcing sớm · Mediator everywhere · Abstract Factory chồng lớp · GenericRepository thần thánh · tự viết DI container · microservice tách module BA.

---

## 4. Ba lớp cấu hình (đặt tên đúng)

| Lớp | Tên | Nơi | Đổi bằng |
|-----|-----|-----|----------|
| Code-level | **Constants** (`PERMISSIONS`, statuses, formats) | `packages/shared` | Đổi code + deploy |
| Boot | **Config** (`ConfigService` + Zod env) | `platform/config` | Env + restart |
| Runtime | **App settings** (`AppSettingsPort`) | `modules/settings` + bảng `app_settings` | DB / admin — không redeploy |
| Theo user/gói | **Entitlements** | `modules/entitlement` | Gán plan — **không** lẫn settings hệ thống |

---

## 5. Logger

- Token DI implements Nest `LoggerService` (M0: `ConsoleAppLogger` JSON + redact).  
- `app.useLogger(...)` để framework cùng pipeline.  
- Đổi Pino sau = đổi provider, **không** sửa call-site service.  
- Không interpolate secret vào message string.

---

## 6. Audit

- Bảng `audit_logs` + **`AuditPort` implement ghi DB từ M1** (không chỉ stub chết).  
- Ghi các hành động nhạy: đổi settings, gán role/permission, lock exam, (mở rộng theo slice).  
- Action codes trong `shared` constants.  
- Khác application Logger (stdout): audit = trách nhiệm nghiệp vụ, query được.

---

## 7. Test

- **Có:** rule chấm, validate/lock, permission, settings defaults, mapping lỗi, pure domain helpers.  
- **Không bắt buộc:** mọi getter/controller mỏng.  
- Test service với **fake ports** (ClockPort, repos) — chứng minh DIP.

---

## 8. Git

- Conventional Commits: `feat|fix|chore|docs|refactor|test(scope): …`  
- Branch: `feat/…`, `fix/…`, `chore/m0-…`  
- PR: Done khi của slice · pattern disclose (nếu có) · migration note · không secret

---

## 9. Definition of Ready / Done (feature sau M1)

**Ready:** bảng liên quan đã có trong schema v2 · permission/constant trong shared · không mâu thuẫn ADR · pattern (nếu cần) đã báo.

**Done:** migration (nếu có) · port/adapter hoặc tái sử dụng port · test rule quan trọng · không console/raw env · Swagger cập nhật · tick slice + cập nhật [`README.md`](./README.md).
