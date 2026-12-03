# M0 — Platform & architecture kernel

> **Status:** done · 2026-12-03  
> Mục tiêu: nền kỹ thuật đủ để phát triển dài hạn; **chưa** schema domain P0 đầy đủ (đó là M1).

SoT bar: [`../engineering-bar.md`](../engineering-bar.md) · Anatomy: [`../../architecture/module-anatomy.md`](../../architecture/module-anatomy.md)

---

## Mục tiêu

Scaffold hiện tại (auth stub + taxonomy đọc + seed) **không** đủ bar. M0 hoàn thiện:

- Source structure Nest-flat + DIP  
- Config env validation + App settings port (dynamic)  
- Logger DI (`LoggerService`)  
- Error handling thống nhất  
- Formatter/linter + boundary rules  
- Git conventions (ghi trong plan/README engineering)  
- DB lifecycle + ORM migration quy ước  
- TransactionPort  
- Repository convention  
- ClockPort  
- Module mẫu **Taxonomy**  
- Ports stub: Mail, Storage  
- Shell modules nghiệp vụ  
- Test logic quan trọng của kernel  
- README cập nhật đủ tài liệu vận hành + convention  

**Không thuộc M0:** redesign toàn bộ ERD P0 (M1); Bank/Exam UI; Pino; Observe bắt buộc; Playwright.

---

## Done khi (mốc)

- [x] Cây thư mục `platform/` + `modules/*` đúng anatomy; ESLint cấm web↔api và hướng cấm service→prisma  
- [x] API import aliases `#platform/*` + `#modules/*` (ESM) + conventions  

- [x] Boot **fail** nếu env thiếu/invalid (Zod)  
- [x] Logger qua DI; không còn `console.log` trong `apps/api/src` (trừ cho phép có chủ đích đã xóa)  
- [x] Global exception filter + error codes `shared`  
- [x] `ClockPort` + SystemClock; test dùng FakeClock  
- [x] `TransactionPort` + Prisma adapter; lifecycle Prisma connect/disconnect + shutdown hooks  
- [x] `AppSettingsPort` + bảng `app_settings` (migration M0.2) + seed defaults  
- [x] Taxonomy refactored: service không Prisma; test fake repo green  
- [x] Shell modules: bank, blueprint, exam, delivery, result, files, entitlement, settings  
- [x] MailPort + StoragePort có impl dev (console/Mailpit / MinIO hoặc no-op có log)  
- [x] README root: architecture pointer, commands, env, migration, link plan + conventions  
- [x] CI lint + tsc + vitest kernel/taxonomy vẫn chạy  

---

## Slices

| Slice | Doc | Status |
|-------|-----|--------|
| M0.1 Structure + boundaries + git/readme pointers | [`../slices/M0.1-structure-boundaries.md`](../slices/M0.1-structure-boundaries.md) | **done** |
| M0.2 Config, Logger, Errors, Settings port | [`../slices/M0.2-config-logger-errors-settings.md`](../slices/M0.2-config-logger-errors-settings.md) | **done** |
| M0.2.5 API `#platform` / `#modules` import aliases | [`../slices/M0.25-api-hash-import-aliases.md`](../slices/M0.25-api-hash-import-aliases.md) | **done** |
| M0.3 Database lifecycle, TransactionPort, ClockPort | [`../slices/M0.3-database-tx-clock.md`](../slices/M0.3-database-tx-clock.md) | **done** |
| M0.4 Taxonomy module mẫu + tests | [`../slices/M0.4-taxonomy-sample-module.md`](../slices/M0.4-taxonomy-sample-module.md) | **done** |
| M0.5 Shells + Mail/Storage ports + README Done | [`../slices/M0.5-shells-ports-readme.md`](../slices/M0.5-shells-ports-readme.md) | **done** |

---

## Phụ thuộc / ghi chú

- Giữ hành vi login + `/app` taxonomy **không regress** sau refactor.  
- Pattern mới trong M0 (Adapter/Repository/UoW) = whitelist; vẫn **disclose** trong PR nếu thêm Strategy/Factory.  
- Schema identity/taxonomy hiện tại giữ để app chạy trong M0; **không** coi là schema v2 — M1 sẽ **thay** (stub demo thiếu nhiều).
