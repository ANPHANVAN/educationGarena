# ADR-01 — Modular monolith (backend) + frontend service riêng

- **Status:** Accepted  
- **Date:** 2026-11-24  
- **Context:** BA freeze; team 2; MVP pipeline tạo đề → khóa → CBT liền mạch. Plan bước 1 cấm microservices nghiệp vụ sớm.

## Decision

1. **Backend = một deployable** (một container / một process) tổ chức theo **module** (bounded context trong repo), không tách Bank/Exam/Delivery thành service riêng ở P0.
2. **Frontend = một service riêng** (container riêng trong compose), gọi API backend.
3. **Infra** (Postgres, MinIO, …) = service container riêng — xem [ADR-05](./05-file-storage-minio.md). Không nhầm “tách infra” với “tách microservice nghiệp vụ”.

## Consequences

- (+) Transaction nghiệp vụ (generate → draft → validate → lock) đơn giản trong một DB/app.  
- (+) Deploy / debug MVP nhanh; agent/dev ship slice E2E.  
- (+) FE/BE scale độc lập khi cần.  
- (−) Module boundary phải giữ kỷ luật trong code (package/folder), không có network boundary bắt buộc.  
- (−) Muốn tách service nghiệp vụ sau: chỉ khi module đã rõ và có bottleneck đo được.

## Alternatives rejected

| Phương án | Lý do bỏ P0 |
|-----------|-------------|
| Microservices theo module BA | Chi phí ops, distributed tx, team nhỏ |
| Monolith FE+BE cùng process | Khó cache/CDN UI; stack FE/BE khác vòng đời |
| BFF tách sớm | Thêm hop không cần cho MVP |
