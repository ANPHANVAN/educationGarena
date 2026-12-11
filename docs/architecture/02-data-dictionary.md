# Data dictionary — schema v2

> **Status:** Draft · 2026-12-07  
> SoT cột và invariant: [01-domain-schema.md](./01-domain-schema.md) · [ADR-06](./adr/06-schema-v2.md)  
> Một schema Prisma. Cột “Module” là owner code (`apps/api/src/modules/…`).

| Bảng | Module | Việc của bảng |
|------|--------|----------------|
| `users` | identity | Tài khoản. `password_hash` null nếu chỉ đăng nhập Google. `organization_id` null = chưa thuộc trung tâm. Xóa mềm: `deleted_at` / `deleted_by`. Email unique chỉ khi `deleted_at` null |
| `user_identities` | identity | Provider ngoài (`google`) + subject ổn định. Unique `(provider, provider_subject)` |
| `user_consents` | identity | Chấp nhận ToS/Privacy theo version tài liệu |
| `user_secrets` | identity | Secret mã hóa (API key LLM của user). Không lưu key thô. Unique `(user_id, purpose)` |
| `roles` | identity | Gói permission seed: `student`, `teacher`, `center_admin`, `content_admin`, `admin` |
| `permissions` | identity | Mã quyền. Guard so mã, không so tên role |
| `user_roles` | identity | User ↔ role N–N |
| `role_permissions` | identity | Role ↔ permission N–N |
| `user_permissions` | identity | Permission gán thêm trên user |
| `organizations` | identity | Trung tâm. MVP không có màn org; cột để gắn sau. Xóa mềm |
| `app_settings` | settings | Cờ runtime (không phải env, không phải gói user) |
| `audit_logs` | audit | Nhật ký append-only. `entity_id` là string (key settings không phải uuid). Actor null = hệ thống |
| `subscription_plans` | entitlement | Gói + `feature_flags` jsonb. Seed `free` |
| `entitlements` | entitlement | Gán gói cho **một** user hoặc **một** org |
| `subjects` | taxonomy | Môn. Seed `MATH` |
| `topics` | taxonomy | Cây L1/L2. `curriculum_code` mặc định `GDPT2018`. `elective` = chuyên đề không bắt ô ma trận chuẩn |
| `grade_levels` | taxonomy | Lớp `10` `11` `12` |
| `cognitive_levels` | taxonomy | `NB` `TH` `VD` `VDC` |
| `item_formats` | taxonomy | `MCQ_SINGLE` `TRUE_FALSE_GROUP` `SHORT_ANSWER` |
| `ownership_layers` | taxonomy | `personal` `center` `system` `secret` |
| `competencies` | taxonomy | `TD` `GQ` `MH`, optional trên câu |
| `file_objects` | files | Metadata MinIO. Unique `(bucket, object_key)` giữ nguyên (key không tái sử dụng). Xóa mềm; job sau mới xóa object |
| `file_attachments` | files | Nối file ↔ thực thể đa hình. Không FK nghiệp vụ |
| `stimuli` | bank | Ngữ liệu. `bundle_policy` `atomic` (cả cụm) hoặc `shared`. Xóa mềm |
| `questions` | bank | Phiếu câu. Mức và chủ đề chính trên câu. `practice_eligible` tách khỏi status duyệt. `archived` vẫn trong kho; `deleted_at` mới là xóa mềm |
| `question_grades` | bank | Câu thuộc nhiều lớp |
| `question_topics` | bank | Chủ đề phụ / L2. Primary vẫn được ghi một dòng để lọc một kiểu |
| `question_items` | bank | Ý chấm được. Đ/S: 4 dòng + `correct_tf` |
| `choices` | bank | Phương án MCQ |
| `accepted_answers` | bank | Đáp án ngắn đã chuẩn hóa + alias tương đương tuyệt đối |
| `import_jobs` | bank | Hàng đợi import P1. Chưa worker |
| `exam_frames` | blueprint | Khung điểm. `is_system` = template đóng băng, không set `deleted_at`. Khung của user thì xóa mềm |
| `exam_frame_sections` | blueprint | Phần: số câu, tổng điểm, `per_item` hoặc `tf_pct` |
| `blueprint_templates` | blueprint | Mã kỳ (`TN_THPT_TOAN_2025`) trỏ khung mặc định |
| `blueprints` | blueprint | Ma trận của user, bám một khung (thường là bản nhân). Xóa mềm |
| `blueprint_cells` | blueprint | Ô: môn + chủ đề + mức + format + số câu. `extra_filters` jsonb cho competency/tag sau |
| `exams` | exam | Hồ sơ đề (tên, thời lượng, ownership). `source` generated hoặc picked. Xóa mềm. Version `locked` không có `deleted_at` |
| `exam_versions` | exam | Draft hoặc locked. Cờ xáo là policy; thứ tự thật nằm trên attempt |
| `exam_version_sections` | exam | Bản sao cách tính lúc khóa (và bản làm việc lúc draft) |
| `exam_version_items` | exam | Một câu trên đề + `content_snapshot`. `stimulus_id` denormalize, không FK |
| `exam_specs` | exam | Đặc tả 1–1 version |
| `exam_spec_rows` | exam | Dòng đặc tả: vị trí, YCCĐ, nhãn chủ đề, câu |
| `classrooms` | delivery | Lớp. Org nullable. `join_code` unique chỉ khi `deleted_at` null. Xóa mềm |
| `enrollments` | delivery | Thành viên lớp |
| `exam_campaigns` | delivery | Bìa đợt thi, optional. Xóa mềm |
| `exam_deliveries` | delivery | **Một link = một đề khóa**. `show_solution` điều khiển trả lời giải. `share_code` unique chỉ khi `deleted_at` null. `closes_at` là hết hạn nộp, không phải xóa mềm |
| `attempts` | result | Một lần làm. `presentation` = thứ tự riêng. `active_slot` chặn hai bài đang dở |
| `attempt_answers` | result | Payload theo id snapshot. Không chứa lời giải |
| `attempt_scores` | result | Điểm theo phần đã copy |

Không có bảng: session, magic link, exam session, essay, tolerance, proctoring.

Xóa mềm chỉ trên 11 bảng gốc ở trên: `updated_at`, `updated_by`, `deleted_at`, `deleted_by` (hai cột user nullable, `ON DELETE SET NULL`). Bảng con, danh mục, audit, consent, bài làm, và snapshot đã khóa không có `deleted_at`. `enrollments.status = left` và `entitlements.status = revoked` giữ nguyên, không thêm cột xóa.
