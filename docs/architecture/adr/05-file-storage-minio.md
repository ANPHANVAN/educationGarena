# ADR-05 — File storage = MinIO (S3) + mỗi hạ tầng một container compose

- **Status:** Accepted  
- **Date:** 2026-11-24  
- **Context:** Stimulus/media (hình, bảng, đoạn); team muốn scale / tách biệt hạ tầng; gọi storage qua mạng Docker, không gắn disk local vào logic app lâu dài.

## Decision

### 1. Object storage

1. Dùng **MinIO** (S3-compatible) làm object storage MVP (và hướng prod self-host / sau đó có thể trỏ cùng abstraction sang R2/S3).
2. Module **Files** trong backend: interface `put / get / delete / presign`; implementation S3 SDK trỏ endpoint MinIO trong Docker network (`http://minio:9000`).
3. Metadata file lưu Postgres (`files` / gắn `stimulus_id`, `question_id`, …): `bucket`, `object_key`, `mime`, `size`, `checksum`.
4. App **không** serve file tĩnh lâu dài từ filesystem container backend (trừ dev fallback tắt mặc định).

### 2. Hạ tầng = service container riêng trong một compose

```text
services:
  frontend:   # UI
  backend:    # modular monolith
  postgres:   # DB
  minio:      # object storage
  # sau: redis, mailpit, …
```

- Mọi service hạ tầng **tách process/container**, nói chuyện qua **Docker network** (DNS tên service).
- Lý do: scale từng lớp, thay image/config độc lập, ranh giới rõ (DB ≠ app ≠ storage).
- **Không** áp dụng cùng pattern để tách Bank/Exam thành nhiều API service (xem [ADR-01](./01-modular-monolith.md)).

### 3. Bucket / path gợi ý

| Prefix / bucket | Nội dung |
|-----------------|----------|
| `stimuli/` | Ngữ liệu dùng chung |
| `questions/` | Media gắn câu |
| `exports/` | (P1) PDF/Word |
| `imports/` | (P1) upload user cho AI parse |

## Consequences

- (+) Đổi MinIO → R2/S3 chỉ đổi config endpoint/credentials.  
- (+) Compose local ≈ topology deploy.  
- (+) FE có thể dùng presigned URL tải media.  
- (−) Dev cần compose up (Postgres + MinIO), không “chỉ npm start” thuần.  
- (−) Backup = DB + bucket, không chỉ một volume app.

## Alternatives rejected

| Phương án | Lý do bỏ |
|-----------|----------|
| Chỉ local disk trên volume backend | Khó scale, gắn chặt container app |
| Cloud R2/S3 bắt buộc từ ngày 1 | Phụ thuộc account/billing khi demo local |
| GridFS trong Mongo | Stack đã hướng Postgres quan hệ |
| Microservice “file-service” riêng P0 | Thêm hop; module Files trong monolith đủ |

## Ops notes (init)

- Compose healthcheck MinIO + tạo bucket seed.  
- Credentials qua `.env` / secrets; không commit key.  
- CORS MinIO nếu browser PUT trực tiếp (presign).
