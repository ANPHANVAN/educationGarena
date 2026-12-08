# Architecture overview — Modular monolith + compose infra

> **Status:** Draft v1 · 2026-11-24  
> SoT nghiệp vụ: [`docs/BA/BA chốt/`](../BA%20chốt/00-Muc-luc.md) · Override: [`00-QUYET-DINH-CHOT.md`](../BA%20chốt/00-QUYET-DINH-CHOT.md)  
> Schema: [`01-domain-schema.md`](./01-domain-schema.md) · ADR: [`adr/`](./adr/)

---

## 1. Mục tiêu thiết kế

- Demo MVP (team 2) với pipeline **Taxonomy → Bank → Blueprint → Exam(+Spec) → Delivery → Result**.
- **Đa môn** từ đầu (engine chung + content pack); Toán seed sâu.
- **Permission-first RBAC** (multi-role); không fork UI theo role.
- Hạ tầng **tách container** trong một `docker compose` để scale / thay thế từng lớp (DB, object storage, …) độc lập.
- Backend **một** service Modular monolith; Frontend **một** service riêng.

---

## 2. Deployment topology (compose)

```text
docker compose
├── web               # Next.js UI — 1 service
├── api               # NestJS modular monolith — 1 service
├── postgres          # DB quan hệ
├── redis             # Session / cache / TTL
├── minio             # Object storage (S3 API) — stimulus / media
├── mailpit           # Dev mail catcher (không dùng prod)
├── nginx             # Prod TLS + reverse proxy
└── network: internal (api ↔ postgres / redis / minio qua DNS compose)
```

Chi tiết phiên bản image / tool: [`stack.md`](./stack.md).

```mermaid
flowchart LR
  subgraph clients [Clients]
    Browser
  end

  subgraph compose [docker compose]
    NX[nginx prod]
    FE[web]
    BE[api<br/>modular monolith]
    PG[(postgres)]
    RD[(redis)]
    S3[minio]
  end

  Browser --> NX
  NX --> FE
  NX --> BE
  Browser -.->|dev trực tiếp| FE
  Browser -.->|dev trực tiếp| BE
  FE -->|API| BE
  BE --> PG
  BE --> RD
  BE -->|S3 API / Docker DNS| S3
```

**Nguyên tắc**

| Lớp | Hình thức | Lý do |
|-----|-----------|--------|
| App nghiệp vụ | 1 container `backend` (modules trong process) | Pipeline tạo đề / khóa / chấm là một transaction nghiệp vụ |
| UI | 1 container `frontend` | Deploy / cache / scale UI tách API |
| Infra | Mỗi capability = 1 service (Postgres, MinIO, …) | Scale & thay thế độc lập; gọi qua mạng Docker |

Chi tiết: [ADR-01](./adr/01-modular-monolith.md), [ADR-05](./adr/05-file-storage-minio.md).

**Không** tách Bank / Exam / Delivery thành microservice ở P0.

---

## 3. Module boundaries (trong `backend`)

Bám `04` §2 + Files + Identity:

```text
[Identity/RBAC]  User · Role N–N · Permission · session
[Taxonomy]       Subject · Topic · levels · formats · ownership_layers
[Bank]           Stimulus · Question · items · choices · review · inventory query
[Blueprint]      Frame · Template · Blueprint · Cell · generate + shortage
[Exam]           Exam · ExamVersion · items · ExamSpec · lock + snapshot
[Audit]          audit_logs append-only (settings, gán quyền, sau này lock)
[Delivery]       Link/campaign · classroom · assign 1 ExamVersion
[Result]         Attempt · answers · scores · history
[Files]          Abstraction → MinIO (presign / put / get)
[Entitlement]    Stub plans/flags (UI billing sau)
```

### Phụ thuộc

```mermaid
flowchart TB
  ID[Identity/RBAC]
  TAX[Taxonomy]
  BANK[Bank]
  BP[Blueprint]
  EX[Exam]
  DEL[Delivery]
  RES[Result]
  FIL[Files]
  ENT[Entitlement stub]
  AUD[Audit]
  SET[Settings]

  TAX --> BANK
  BANK --> BP
  BP --> EX
  EX --> DEL
  DEL --> RES
  BANK --> EX
  ID --> BANK
  ID --> BP
  ID --> EX
  ID --> DEL
  ID --> RES
  FIL --> BANK
  ENT --> DEL
  ENT --> RES
  SET --> AUD
  ID --> AUD
  EX --> AUD
```

| Module | Được gọi bởi | Không được làm |
|--------|--------------|----------------|
| Identity/RBAC | Mọi module | `if (role === Teacher)` để chọn route |
| Taxonomy | Bank, Blueprint | Hard-code một môn |
| Bank | Blueprint, Exam | Sửa nội dung đề đã lock |
| Blueprint | Exam (generate) | Phục vụ Attempt trực tiếp |
| Exam | Delivery, Result | Random nhiều version trên cùng link |
| Delivery | Result | Sinh đề mới lúc HS vào thi |
| Result | — | Đổi key trên version đã có attempt |
| Files | Bank, Exam | Logic ma trận / chấm |
| Entitlement | Delivery, Result | UI thu tiền P0 |
| Audit | Identity, Settings, Exam | Sửa hoặc xóa dòng log |
| Settings | Audit | Nhầm với entitlement của user |

---

## 4. Luồng nghiệp vụ lõi (khóa trong design)

Hai đường tạo đề, **một** đường khóa:

```mermaid
flowchart TD
  F[Khung bài thi / Template] --> BP[Blueprint COARSE hoặc FINE]
  P[Picker chọn tay] --> DRAFT
  BP --> GEN[Generate + shortage]
  GEN --> DRAFT[ExamVersion DRAFT + ExamSpec DRAFT]
  DRAFT --> EDIT[Swap cùng ô · reorder · YCCĐ]
  EDIT --> VAL[Validate khớp BlueprintCell]
  VAL --> LOCK[LOCK + snapshot]
  LOCK --> DEL[Delivery: 1 link ↔ 1 ExamVersion]
  DEL --> ATT[Attempt]
  ATT --> GRADE[Chấm theo snapshot section]
  GRADE --> OUT[Result / history]
```

Invariants: [ADR-03](./adr/03-exam-version-snapshot.md), [ADR-06](./adr/06-schema-v2.md). Chấm không đọc khung đang sống. Một link không random version.

---

## 5. Content pack vs platform

| Platform (code chung) | Content pack (data/config) |
|----------------------|----------------------------|
| Modules trên, CBT UI, chấm 3 format | Topic tree theo Subject |
| Blueprint engine, đặc tả, khóa, xáo | Template kỳ (`TN_THPT_TOAN_*`, …) |
| Score policy **config** trên khung | Seed câu / stimulus |

Không `if (subject === 'math')` trong engine — chỉ khác pack.

---

## 6. API & FE (mỏng)

- FE gọi REST của `api`; auth cookie session Redis ([ADR-02](./adr/02-auth-and-rbac.md), chi tiết [`stack.md`](./stack.md)).
- Menu / route guard = **permission**, không = role name ([ADR-04](./adr/04-multi-role-permission-ui.md)).
- Route map màn: BA `13` — không nhân đôi theo Teacher/Student khi cùng `exam.create`.

---

## 7. Ngoài scope bước design này

- Microservices nghiệp vụ, event bus, CQRS nặng  
- Pixel UI / plan 40 màn  
- P1 AI import (chỉ chừa chỗ Files + optional `ImportJob` sau)  
- Màn `/app/org/…`, ExamSession ca/phòng, proctoring ML  

Stack cụ thể: **bước 2 xong** — [`stack.md`](./stack.md) · 2026-12-01.

---

## 8. Done checklist (bước 1)

- [x] Module list + phụ thuộc + topology compose  
- [x] Schema / ERD P0 — [`01-domain-schema.md`](./01-domain-schema.md)  
- [x] ADR-01 … ADR-05  
- [x] Team ACK → [`stack.md`](./stack.md)
