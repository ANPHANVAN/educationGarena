# M1 — Schema v2 + Audit (human gate)

> **Status:** doing · 2026-12-03  
> **Gate:** User (mid/senior) **Approve** schema + migration trước khi mở M2.  
> Sau M1: task feature chỉ nhìn schema/ADR mà triển khai — không vừa code vừa nghĩ bảng.

SoT sketch hiện tại (sẽ bump): [`../../architecture/01-domain-schema.md`](../../architecture/01-domain-schema.md) · ADR-01…05

**Schema Prisma/init hiện tại = demo sơ bộ** (taxonomy + auth stub) — **thiếu nhiều**, **sẽ bị thay** bởi schema v2 + migration từ zero / seed lại. Không cố giữ tương thích lâu dài với stub.

---

## Mục tiêu

Thiết kế lại **toàn bộ schema P0** (+ extension points P1/user thật) đủ:

1. Phase demo MVP (`06` / QUYET-DINH)  
2. Phase user thật (org nullable, entitlement, audit, settings)  
3. Phase mở rộng (AI import metadata, audio placeholder, multi-tenant UI sau)

Kèm **AuditPort implement ghi DB** (đã chốt) — không chỉ bảng chết.

---

## Done khi (mốc)

- [ ] `01-domain-schema.md` **v2** — ERD đủ, invariants, anti-patterns, owner module từng cụm bảng  
- [ ] ADR-06 Schema v2 (Accepted) — khác biệt vs sketch v1  
- [ ] `schema.prisma` + **migration(s)** apply local sạch từ zero  
- [ ] Seed: roles/permissions, settings defaults, taxonomy Toán, (template codes nếu đã có bảng)  
- [ ] Data dictionary ngắn (bảng → module)  
- [ ] `audit_logs` + `AuditPort` + adapter Prisma **ghi được**; gọi thử từ đổi settings và/hoặc thao tác identity nhạy  
- [ ] Action codes audit trong `packages/shared`  
- [ ] Entitlement/plan **stub tables** (UI billing sau)  
- [ ] Files metadata tables (binary MinIO)  
- [ ] **Human Approve** ghi vào ADR-06 / plan README  

**Không thuộc M1:** UI Bank/Exam/CBT; implement generate đề; Playwright.

---

## Phạm vi dữ liệu (checklist thiết kế — chi tiết trong schema v2)

| Cụm | Bắt buộc P0 | Stub / extension |
|-----|-------------|------------------|
| Identity / RBAC | users, roles, permissions, N–N, user_permissions | org_id nullable |
| Settings | `app_settings` | — |
| Audit | `audit_logs` + indexes | retention policy sau |
| Taxonomy | subjects, topics, (levels/formats master nếu cần) | — |
| Bank | questions, items, choices, ownership, stimulus | import_job P1 |
| Files | file_objects / attachments meta | audio later |
| Blueprint | frames, sections, templates, blueprints, cells | — |
| Exam | exams, versions, items+snapshot, specs | variants P1 |
| Delivery | links/campaigns, classrooms, enrollments | — |
| Result | attempts, answers, scores | tab-blur P1 |
| Entitlement | plans, entitlements, feature_flags jsonb | billing UI sau |

Nguyên tắc: subject-agnostic · lock=snapshot · 1 link ↔ 1 ExamVersion · permission-first · ownership + org nullable.

---

## Slices (sau khi bắt đầu M1)

| Slice | Việc | Status |
|-------|------|--------|
| M1.1 | Workshop ERD v2 + ADR-06 draft (doc trước code) | todo |
| M1.2 | Prisma schema + migrations + seed | todo |
| M1.3 | AuditPort implement + ghi settings/identity; dictionary; Approve | todo |

(Chi tiết file slice tạo khi chuyển milestone.)

---

## Rủi ro

| Rủi ro | Giảm |
|--------|------|
| Vẽ thừa cột P2 | Chỉ extension point (jsonb/nullable), không UI |
| Migration khổng lồ một phát | Có thể nhiều migration logical; một Approve cuối |
| Phá auth đang chạy | **Chấp nhận thay stub:** migration từ zero + seed lại; README ghi rõ reset DB local |
