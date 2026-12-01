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
Plan slices M0→M3 trong docs/plan/ (bước 4)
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

## Bước 4 — Plan triển khai trong source (1 ngày)

Tạo `docs/plan/` (agent-friendly):

```text
docs/plan/
  README.md                 ← milestone hiện tại + status
  milestones/
    M0-skeleton.md
    M1-bank.md
    M2-exam-builder.md
    M3-delivery-cbt.md
  slices/                   ← chỉ slice đang / sắp làm
```

### Milestone (demo được)

| Mốc | Mục tiêu | Phụ thuộc BA |
|-----|----------|--------------|
| **M0** Skeleton | Auth, home, master data, seed, RBAC stub | `13` tài khoản; `04` |
| **M1** Bank | DS/form câu + stimulus + ownership + tồn kho + review | `05`, `13` §3.2 |
| **M2** Tạo đề | Template → khung → COARSE/FINE → sinh → đặc tả → validate → khóa → kho | `03`, `09`, `13` §3.3 + §7 |
| **M3** Giao & thi | Delivery, link/kỳ, lớp, lobby, CBT, nộp, kết quả, lịch sử | `13` §3.4 |
| **M4** P1 | Inbox, export, báo cáo, luyện, variants, **AI parse API key user**, paywall thô… | `06` P1 |
| Sau | Billing UI, QR, org UI… | `13` §4, §8 |

### Slice P0 gợi ý (không tách 40 màn)

1. Auth + Legal  
2. Home hub  
3. Master + seed  
4. Bank + form + stimulus  
5. Tồn kho  
6. Review queue  
7. Tạo đề matrix  
8. Tạo đề fixed (picker)  
9. Đặc tả → khóa → kho  
10. Delivery + share  
11. Lớp + kỳ  
12. CBT E2E  

Mỗi slice file: Status, link BA, **Done khi** (5–8 bullet), Ngoài scope, Tasks (3–6 item / 0.5–1 ngày).

### Tracking (team nhỏ + agent)

- Checkbox markdown trong `docs/plan/` + PR  
- 1 slice = `Status: doing`; không mở slice mới nếu chưa demo được (trừ nền tảng song song)  
- Issues GitHub optional (1 issue = 1 slice)

---

## Nhịp làm liên tục sau bước 4

1. Chọn 1 milestone, 1 slice `doing`  
2. Agent/dev làm theo tasks → PR nhỏ  
3. Cuối slice: chạy checklist “Done khi” (+ `13` §7 nếu liên quan)  
4. Tick slice → cập nhật `docs/plan/README.md` → slice kế  
5. Mỗi 1–2 tuần: so `06` MVP — chưa khép GV→HS thì **không** nhảy P1/M4

---

## Checklist trạng thái tổng

- [x] **Bước 0** — BA chốt v1.0-freeze  
- [x] **Bước 1** — `docs/architecture/` (overview + schema + ADR + draw.io/mermaid) · 2026-11-24  
- [x] **Bước 2** — [`stack.md`](../architecture/stack.md) · 2026-12-01  
- [x] **Bước 3** — Init source chạy được · 2026-12-01  

- [ ] **Bước 4** — `docs/plan/` M0–M3 + slice đầu  
- [ ] **Đang code** — slice đầu tiên (thường M0 hoặc Auth)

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
