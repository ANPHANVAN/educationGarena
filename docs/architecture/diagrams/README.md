# Draw.io diagrams

> Tạo bằng MCP **user-drawio** (2026-11-24).  
> **SoT đọc trên Git:** Mermaid trong [`../01-domain-schema.md`](../01-domain-schema.md) và [`../00-overview.md`](../00-overview.md).  
> Nguồn Mermaid tái tạo diagram: thư mục này (`*.mmd`).

## Sheets (mỗi file = 1 sheet / 1 lần `create_diagram`)

| Sheet | File nguồn | Nội dung |
|-------|------------|----------|
| Compose topology | [`01-compose-topology.mmd`](./01-compose-topology.mmd) | FE + BE monolith + Postgres + MinIO |
| Module deps | [`02-module-deps.mmd`](./02-module-deps.mmd) | Phụ thuộc module trong backend |
| ERD A | [`erd-a-identity.mmd`](./erd-a-identity.mmd) | Identity / RBAC / Org / Entitlement |
| ERD B | [`erd-b-bank.mmd`](./erd-b-bank.mmd) | Taxonomy / Bank / Files |
| ERD C | [`erd-c-exam.mmd`](./erd-c-exam.mmd) | Frame / Blueprint / Exam / Spec |
| ERD D | [`erd-d-delivery.mmd`](./erd-d-delivery.mmd) | Delivery / Attempt / Result |

## Cách mở lại trên Draw.io

1. Mở [app.diagrams.net](https://app.diagrams.net) → *Arrange → Insert → Advanced → Mermaid*.  
2. Dán nội dung file `.mmd` tương ứng.  
3. Hoặc nhờ agent gọi lại MCP `user-drawio/create_diagram` với cùng Mermaid (đã có trong chat session tạo architecture).

Diagrams cũng đã được render editable trong Cursor chat khi chạy bước 1.
