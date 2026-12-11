# Draw.io diagrams

> Cập nhật **schema v2** · 2026-12-07  
> SoT đọc trên Git: Mermaid trong [`../01-domain-schema.md`](../01-domain-schema.md) và file `.mmd` cùng thư mục (hai bản cùng nội dung ERD).  
> Prisma: `apps/api/prisma/schema.prisma`.

[`educationalarena_schema.json`](../educationalarena_schema.json) là sơ đồ ChartDB (Share → Export Diagram → JSON; mở lại bằng Share → Import Diagram). Mỗi lần đổi schema trong hệ thống (`schema.prisma` và migration) phải cập nhật song song file JSON này, rồi export đè lên đúng file — không để schema Postgres và sơ đồ ChartDB lệch nhau. Index `*_active_uidx` trên ChartDB là unique một phần (`WHERE deleted_at IS NULL`); ChartDB không vẽ được mệnh đề WHERE.

## Sheets (mỗi file = 1 sheet / 1 lần `create_diagram`)

| Sheet | File nguồn | Nội dung |
|-------|------------|----------|
| Compose topology | [`01-compose-topology.mmd`](./01-compose-topology.mmd) | FE + BE monolith + Postgres + MinIO |
| Module deps | [`02-module-deps.mmd`](./02-module-deps.mmd) | Phụ thuộc module trong backend |
| ERD A | [`erd-a-identity.mmd`](./erd-a-identity.mmd) | Identity / RBAC / Org / Entitlement / Audit / Settings |
| ERD B | [`erd-b-bank.mmd`](./erd-b-bank.mmd) | Taxonomy / Bank / Files / ImportJob |
| ERD C | [`erd-c-exam.mmd`](./erd-c-exam.mmd) | Frame / Template / Blueprint / Exam / snapshot điểm |
| ERD D | [`erd-d-delivery.mmd`](./erd-d-delivery.mmd) | Campaign / link / Attempt / xáo từng bài |
| ERD full | [`erd-full.mmd`](./erd-full.mmd) | Một sơ đồ, đủ 49 bảng. Màu cụm: định danh, nhật ký, gói, phân loại, ngân hàng, ma trận, đề thi, giao đề, bài làm |

## Cách mở lại trên Draw.io

1. Mở [app.diagrams.net](https://app.diagrams.net) → *Arrange → Insert → Advanced → Mermaid*.  
2. Dán nội dung file `.mmd` tương ứng.  
3. Hoặc nhờ agent gọi lại MCP `user-drawio/create_diagram` với cùng Mermaid (đã có trong chat session tạo architecture).

Diagrams cũng đã được render editable trong Cursor chat khi chạy bước 1.
