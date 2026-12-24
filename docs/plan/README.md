# Plan triển khai — Educational Arena

> **Status:** Active · 2026-12-02  
> SoT nghiệp vụ: [`../BA/BA chốt/`](../BA%20chốt/00-Muc-luc.md) · Override: [`00-QUYET-DINH-CHOT.md`](../BA%20chốt/00-QUYET-DINH-CHOT.md)  
> Architecture: [`../architecture/`](../architecture/README.md) · Stack: [`../architecture/stack.md`](../architecture/stack.md)  
> Điều phối giai đoạn: [`../Agent chat/00-Plan-tong-tu-BA-den-code.md`](../Agent%20chat/00-Plan-tong-tu-BA-den-code.md)

**Bar:** middle–senior — nền cứng trước, schema chốt trước feature, cắt dọc UI+API sau M1. Không vibe-code.

---

## Đang làm

| | |
|--|--|
| **Milestone** | **M3 — Bank** (đã cắt 7 slice) |
| **Slice doing** | — (M2 done 2026-12-22, gồm M2.5 UI phân quyền + Hub Master data; còn E2E Google OAuth và Gmail SMTP thật khi có credential) |
| **Next** | [M3.1 — Bank nền + MCQ + KaTeX](./slices/M3.1-bank-core-mcq.md) (quyết định M3 đã chốt 2026-12-22) |

---

## Milestone

| Mốc | Mục tiêu | Status | Doc |
|-----|----------|--------|-----|
| **M0** | Platform & architecture kernel (Nest-flat + DIP, DX, module mẫu Taxonomy) | **done** | [M0](./milestones/M0-platform-kernel.md) |
| **M1** | Schema v2 đủ P0 + stub mở rộng; **AuditPort implement**; human gate | **done** (Approved 2026-12-18) | [M1](./milestones/M1-schema-v2.md) |
| **M2** | Identity shell dọc: Auth (+ Google OAuth, magic link)/Legal/Home/RBAC + UI phân quyền admin trên schema v2 | **done** | [M2](./milestones/M2-identity-shell.md) |
| **M3** | Bank dọc: formats → stimulus → inventory | todo | [M3](./milestones/M3-bank.md) |
| **M4** | Exam pipeline: fixed + matrix → spec → validate → lock | todo | [M4](./milestones/M4-exam-pipeline.md) |
| **M5** | Delivery + CBT + Result (+ lớp/kỳ mỏng) | todo | [M5](./milestones/M5-delivery-cbt.md) |
| **M6** | Harden + P1 theo `06` (sau khi khép demo P0) | later | — |

```text
M0 Platform kernel
    ↓
M1 Schema v2 + Audit  ← human approve rồi mới feature
    ↓
M2 Identity shell (Auth+OAuth+magic link, UI+API)
    ↓
M3 Bank → M4 Exam → M5 Delivery/CBT (+ Playwright)
    ↓
M6 P1
```

> Slice file chi tiết cho **M3–M5** cắt sau **M1 Approved**.

---

## Tài liệu bắt buộc trước khi code

| File | Ai đọc |
|------|--------|
| [engineering-bar.md](./engineering-bar.md) | Mọi agent/dev — DIP, pattern disclose, cấm gì |
| [../architecture/coding-conventions.md](../architecture/coding-conventions.md) | Convention code + Nest-flat anatomy |
| [../architecture/module-anatomy.md](../architecture/module-anatomy.md) | Cấu trúc module mẫu |
| BA chốt + ADR | Quyết định nghiệp vụ / kỹ thuật cứng |

---

## Quy tắc làm việc

1. **1 slice `doing`** tại một thời điểm (trừ nền tảng song song đã ghi trong slice).  
2. Slice = **UI + API + migration cần thiết** (sau M1); M0/M1 có thể chỉ platform/schema.  
3. Áp **Design Pattern** → **báo user trước** (xem engineering-bar).  
4. Cuối slice: tick **Done khi** → cập nhật README này → mở slice kế.  
5. Chưa khép tiêu chí demo `06` §8 / QUYET-DINH → **không** nhảy M6/P1.  
6. **Slice chi tiết M3–M5** chỉ cắt sau **M1 Schema Approved** (khi ERD/v2 đủ để chia PR nhỏ). Milestone M3–M5 hiện là outline mục tiêu.

---

## Cấu trúc thư mục

```text
docs/plan/
  README.md
  engineering-bar.md
  milestones/
    M0-platform-kernel.md
    M1-schema-v2.md
    M2-identity-shell.md
    M3-bank.md
    M4-exam-pipeline.md
    M5-delivery-cbt.md
  slices/                    ← chỉ doing + sắp làm
    M0.1-structure-boundaries.md
    M0.2-config-logger-errors-settings.md
    M0.2.5-api-hash-import-aliases.md
    M0.3-database-tx-clock.md
    …
    M2.1-auth-email-legal.md
    M2.2-home-profile-rbac.md
    M2.3-magic-link-reset.md
    M2.3b-smtp-auth-prod.md
    M2.4-google-oauth.md
    M2.5-admin-access-master-data.md
    M3.1-bank-core-mcq.md
    …
    M3.7-inventory-seed.md
```
