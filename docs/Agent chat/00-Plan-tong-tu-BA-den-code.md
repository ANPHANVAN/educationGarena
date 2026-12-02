# Plan tổng — từ BA → thiết kế → init → triển khai

> Ngày lập: 2026-11-24  
> Ngữ cảnh: BA Demo đã research xong → freeze vào `docs/BA/BA chốt/` → tiếp tục system design / stack / init / plan slice.  
> SoT nghiệp vụ: [`docs/BA/BA chốt/`](../BA%20chốt/00-Muc-luc.md) · Override: [`00-QUYET-DINH-CHOT.md`](../BA%20chốt/00-QUYET-DINH-CHOT.md)

---

## Nguyên tắc thứ tự (đừng đảo)

```text
BA freeze (bước 0)
    ↓
System design mỏng — module + schema + ADR (bước 1)
    ↓
Tech stack khớp design + team (bước 2)
    ↓
Init source — chạy được, seed mỏng (bước 3)
    ↓
Plan milestones M0→M5 (+M6 P1) trong docs/plan/ (bước 4)
    ↓
Code liên tục — 1 slice doing / PR nhỏ
```

- Không chọn stack trước khi schema/module rõ.  
- Không viết plan 40 màn trước khi repo chạy được.  
- `13` catalogue màn = map; backlog = **slice E2E**, không = từng màn.

---

## Bước 0 — Chốt BA *(đã xong 2026-11-24)*

| Việc | Kết quả |
|------|---------|
| Họp 8 câu hỏi phạm vi / RBAC / P1 | Ghi trong `BA chốt/00-QUYET-DINH-CHOT.md` |
| Copy + freeze bộ tài liệu cần design | `docs/BA/BA chốt/` v1.0-freeze |
| P1 bổ sung AI parse PDF/docs (API key user) | `06`, `05`, `13` §7 #17 |
| RBAC multi-role; tạo đề theo permission | `04` §1.1, `13` §7 #13–15 |
| Demo trỏ SoT sang chốt | `BA Demo/00-Muc-luc.md` |

**Done:** team ACK bản chốt → không mở lại research trừ contradiction (version bump).

---

## Bước 1 — System design mỏng (2–4 ngày) *(done 2026-11-24)*

Tạo `docs/architecture/` — xem [`../architecture/README.md`](../architecture/README.md):

| File | Nội dung tối thiểu |
|------|-------------------|
| `00-overview.md` | Modular monolith **backend 1 service** + **frontend 1 service**; modules bám `04` §2; compose: postgres + minio + … |
| `01-domain-schema.md` | ERD / bảng P0 từ entity `04` + rule `09` (snapshot khóa đề, stimulus bundle, COARSE/FINE, multi-subject) |
| `diagrams/` | Mermaid nguồn + Draw.io (MCP): topology, modules, ERD A–D |
| `adr/` | ADR-01 monolith+FE tách · 02 auth · 03 snapshot · 04 multi-role · **05 MinIO + mỗi infra 1 container compose** |

**Done khi:** sketch schema + danh sách module + ADR cứng. Chưa cần wireframe full (`13` đủ).

**Không làm ở bước này:** microservices *nghiệp vụ*, event bus, UI pixel-perfect, plan P1 chi tiết. (Tách **infra** container trong compose = đã chốt ADR-05.)

---

## Bước 2 — Chọn tech stack (½–1 ngày)

Chỉ sau bước 1. Ghi `docs/architecture/stack.md` (1 trang):

| Nhu cầu BA | Hệ quả |
|------------|--------|
| Form câu + LaTeX + CBT | FE hiện đại (React/Next…) |
| Ma trận, validate, snapshot | DB quan hệ (Postgres) |
| Team 2 người, MVP | 1 repo / modular monolith |
| RBAC multi-role | Auth + bảng Role/Permission (User↔Role N–N) |
| Stimulus media | Storage abstraction (MVP local / R2 sau) |

Nguyên tắc: stack team + agent ship nhanh, không “đúng enterprise”.

---

## Bước 3 — Init source (1–2 ngày)

Scaffold, **không** code hết feature:

- [x] App / monorepo theo stack đã chọn  
- [x] Lint, format, `.env.example`, CI tối thiểu  
- [x] Migration: vài bảng Taxonomy (+ Role/Permission stub)  
- [x] Auth stub + route `/app` (Home)  
- [x] Seed Subject / Topic Toán mỏng từ `10`  
- [x] `README` — clone → run → login dummy  

**Done khi:** môi trường local chạy được end-to-end tối thiểu.

---

## Bước 4 — Plan triển khai trong source *(done 2026-12-02)*

SoT chi tiết: [`../plan/README.md`](../plan/README.md) · bar: [`../plan/engineering-bar.md`](../plan/engineering-bar.md).

```text
docs/plan/
  README.md
  engineering-bar.md          ← DIP, pattern disclose, settings vs constants
  milestones/ M0…M5
  slices/                     ← doing + sắp làm
```

### Milestone (engineering-first, rồi dọc UI+API)

| Mốc | Mục tiêu |
|-----|----------|
| **M0** Platform kernel | Nest-flat + DIP, config/logger/errors/settings, tx/clock, Taxonomy mẫu, shells, README |
| **M1** Schema v2 + Audit | ERD đủ 3 phase; human gate; AuditPort ghi DB |
| **M2** Identity shell | Auth email/password + Google OAuth + magic link · Legal/Home/RBAC dọc |
| **M3** Bank | Formats → stimulus → inventory |
| **M4** Exam pipeline | Fixed + matrix → spec → validate → lock |
| **M5** Delivery + CBT | Link → lobby → CBT → score → history |
| **M6** P1 | Sau khi khép `06` §8 |

### Tracking

- Checkbox trong `docs/plan/` + PR  
- 1 slice `doing`; **Design Pattern → báo user trước**  
- Schema feature: chỉ sau M1 Approved  
- Slice chi tiết M3–M5: cắt lại sau M1 (milestone hiện = outline) |

---

## Nhịp làm liên tục sau bước 4

1. Chọn 1 milestone, 1 slice `doing` (đang: M0)  
2. Agent/dev làm theo tasks → PR nhỏ; **pattern mới → báo user**  
3. Cuối slice: checklist “Done khi” (+ `13` §7 nếu liên quan)  
4. Tick slice → cập nhật `docs/plan/README.md` → slice kế  
5. **M1 Approved** trước mọi Bank/Exam  
6. Mỗi 1–2 tuần: so `06` MVP — chưa khép GV→HS thì **không** nhảy P1/M6

---

## Checklist trạng thái tổng

- [x] **Bước 0** — BA chốt v1.0-freeze  
- [x] **Bước 1** — `docs/architecture/` (overview + schema + ADR + draw.io/mermaid) · 2026-11-24  
- [x] **Bước 2** — [`stack.md`](../architecture/stack.md) · 2026-12-01  
- [x] **Bước 3** — Init source chạy được · 2026-12-01  

- [x] **Bước 4** — [`docs/plan/`](../plan/README.md) M0–M5 + engineering bar · 2026-12-02  
  - M0 Platform kernel → M1 Schema v2+Audit (human gate) → M2…M5 dọc UI+API  
- [ ] **Đang code** — slice [`M0.1-structure-boundaries`](../plan/slices/M0.1-structure-boundaries.md)

---

## Tài liệu liên quan

| Tài liệu | Dùng khi |
|----------|----------|
| [BA chốt / mục lục](../BA%20chốt/00-Muc-luc.md) | Mọi quyết định nghiệp vụ |
| [QUYET-DINH-CHOT](../BA%20chốt/00-QUYET-DINH-CHOT.md) | Override + P0/P1 + checklist #13–17 |
| [06 MVP](../BA%20chốt/06-MVP-uu-tien-va-pham-vi.md) | Cắt phạm vi |
| [13 Luồng màn](../BA%20chốt/13-Luong-man-hinh-va-chuc-nang.md) | Map màn / route / miss UI |
| [Agent chat gốc](./tôi%20hỏi%20agent.md) | Ý tưởng ban đầu |

---

## Ghi chú

Plan này là **điều phối giai đoạn**, không thay `docs/plan/` chi tiết slice (bước 4 mới tạo).  
Khi bắt đầu bước 1: tạo `docs/architecture/` theo bảng ở trên; không sửa freeze BA trừ contradiction (bump version trong `00-QUYET-DINH-CHOT`).
