# Architecture — bước 1 (system design mỏng)

> **Status:** Draft v1 · 2026-11-24  
> SoT nghiệp vụ: [`../BA/BA chốt/`](../BA%20chốt/00-Muc-luc.md)  
> Plan tổng: [`../Agent chat/00-Plan-tong-tu-BA-den-code.md`](../Agent%20chat/00-Plan-tong-tu-BA-den-code.md)

## Tài liệu

| File | Nội dung |
|------|----------|
| [00-overview.md](./00-overview.md) | Modular monolith + FE riêng + compose infra; module boundaries |
| [01-domain-schema.md](./01-domain-schema.md) | ERD Mermaid P0 v2 + invariants |
| [02-data-dictionary.md](./02-data-dictionary.md) | Bảng → module |
| [stack.md](./stack.md) | **Bước 2** — tech stack Accepted (Next/Nest/Prisma/compose…) |
| [coding-conventions.md](./coding-conventions.md) | Nest-flat + DIP, cấm hard-code, migration, errors |
| [module-anatomy.md](./module-anatomy.md) | Cấu trúc module + DI wiring; mẫu Taxonomy |
| [diagrams/](./diagrams/) | Draw.io (MCP) — topology, modules, ERD A–D |
| [adr/](./adr/) | Quyết định cứng |
| [../plan/](../plan/README.md) | **Bước 4** — milestone M0–M5 + engineering bar |

## ADR

| # | File | Quyết định |
|---|------|------------|
| 01 | [01-modular-monolith.md](./adr/01-modular-monolith.md) | Backend 1 service modules; FE 1 service |
| 02 | [02-auth-and-rbac.md](./adr/02-auth-and-rbac.md) | Auth + Role/Permission N–N |
| 03 | [03-exam-version-snapshot.md](./adr/03-exam-version-snapshot.md) | Lock = snapshot nội dung câu |
| 04 | [04-multi-role-permission-ui.md](./adr/04-multi-role-permission-ui.md) | Permission-first UI; không fork theo role |
| 05 | [05-file-storage-minio.md](./adr/05-file-storage-minio.md) | MinIO qua Docker network; mỗi infra = 1 container |
| 06 | [06-schema-v2.md](./adr/06-schema-v2.md) | Schema v2 thay stub — **Proposed**, chờ Human Approve |

## Topology (tóm tắt)

```text
compose: web | api (modular monolith) | postgres | redis | minio | mailpit(dev) | nginx(prod)
```

Chi tiết stack: [`stack.md`](./stack.md).

## Done bước 1–2

- [x] Overview + modules  
- [x] Schema + Mermaid ERD (v2: [01](./01-domain-schema.md), chờ Approve ADR-06)  
- [x] Draw.io sheets  
- [x] ADR 01–05  
- [x] Bước 2 [`stack.md`](./stack.md) · 2026-12-01
