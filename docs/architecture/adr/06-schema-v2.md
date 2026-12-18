# ADR-06 — Schema v2 (thay stub, đủ P0 + điểm cắm)

- **Status:** Accepted — Human Approve 2026-12-18 (AnPhan)
- **Date:** 2026-12-07
- **Context:** Sketch [01-domain-schema.md](../01-domain-schema.md) (v1, 2026-11-24) và Prisma init chỉ có auth stub + taxonomy mẫu. M1 chốt schema trước feature. BA freeze (`00-QUYET-DINH` → `09` → `06`) và ADR-02…05 giữ nguyên; file này ghi chỗ v1 không đủ để triển khai M2–M5 mà không migrate lại.

## Decision

1. **Một baseline Postgres mới**, không giữ tương thích stub. Local: xóa migration init, `prisma migrate reset`, seed lại. Chưa có production.
2. **Giữ xương v1** (subject-agnostic, Đ/S = 1 câu + 4 ý, lock = snapshot nội dung, 1 link ↔ 1 ExamVersion, permission N–N, ownership + `organization_id` nullable, file binary ở MinIO).
3. **Bổ sung bắt buộc** so với sketch:

| Lỗ v1 | Quyết định v2 |
|-------|----------------|
| Câu không gắn lớp | `grade_levels` + `question_grades` (một câu nhiều lớp) |
| Điểm đọc khung đang sống | Khi khóa, copy cách tính sang `exam_version_sections`. Chấm chỉ đọc bản sao |
| Cờ xáo trên version = cả lớp cùng thứ tự | Nội dung đề chung; `attempts.presentation` xáo **từng thí sinh**. Đáp án lưu id trong snapshot, không lưu nhãn A–D đang hiện |
| Classroom bắt org | `classrooms.organization_id` nullable, `created_by` bắt buộc |
| User chỉ password | `password_hash` nullable + `user_identities` (Google). Session và magic link vẫn Redis |
| Không audit | `audit_logs` append-only + `AuditPort` ghi DB |
| Gói / file / import chỉ trong đầu | `subscription_plans` + `entitlements`; `file_objects` + `file_attachments`; `import_jobs` + `user_secrets` (ciphertext) — chưa UI, chưa worker |
| Tồn kho luyện vs thi | `questions.status` giữ 5 trạng thái duyệt; `practice_eligible` cho luyện. Không thêm status thứ sáu |
| Chủ đề chính mơ hồ | `questions.primary_topic_id` bắt buộc; `question_topics` là tag thêm |
| Khung template bị sửa nhầm | `exam_frames.is_system`. Dùng template = nhân bản khung, không sửa khung hệ thống |
| Chọn tay không có ma trận | `exam_versions.blueprint_id` nullable; `exams.source = generated \| picked` |
| Stimulus đọc hiểu bị xé | `stimuli.bundle_policy = atomic \| shared`. `atomic`: thiếu câu anh em thì không khóa |
| ToS | `user_consents` (mã tài liệu + version) |

4. **Cố ý không có bảng:** `exam_sessions`, essay/rubric, `tolerance`, proctoring events, ranking, sessions, magic-link tokens. Tab-blur sau này: `attempts.meta` jsonb.
5. **Điểm số** là `Decimal`. Vòng đời là enum Prisma. Mã nghiệp vụ (format, mức, ownership, lớp, competency) là bảng code — thêm ESSAY/audio sau không cần enum mới cho mọi thứ.
6. **Một attempt đang làm** trên một delivery: `attempts.active_slot` unique (ví dụ `userId:deliveryId`), `NULL` khi đã nộp. Postgres cho nhiều `NULL`, Prisma vẫn khai báo được `@unique`.
7. **`secret`:** không vào tồn kho. Chỉ xuất hiện trong snapshot của đề đã giao. Chưa có bảng grant.
8. **Entitlement** gắn user **hoặc** organization (đúng một phía — rule app; chưa check constraint SQL vì Prisma drift). Seed plan `free`.
9. **File đính kèm đa hình** (`entity_type` + `entity_id`) không có FK tới câu/stimulus. Cố ý, để audio/import/export dùng lại. Binary không nằm Postgres.
10. **Audit** ghi trong cùng `TransactionPort.run` với thay đổi. `actor_user_id` null = hệ thống. Action codes trong `packages/shared`.

## Snapshot (mở rộng ADR-03)

`exam_version_items.content_snapshot` bắt buộc khi `locked`. Attempt/chấm/hiển thị đề **không** join `questions` để lấy đáp án hay lời giải.

```text
subject_id, item_format, cognitive_level, primary_topic_id,
stem, yccd, solution?,
stimulus?: { id, content, bundle_policy },
items[]: {
  id, position, stem?, explanation?,
  correct_tf?,                         // Đ/S
  choices?: [{ id, label, content, is_correct }],
  accepted_answers?: [{ value_normalized, aliases }],
  answer_type?                         // short
},
score_max
```

Đ/S = một dòng item của đề + đúng 4 ý trong `items`. Id choice/ý là id **copy lúc khóa** (có thể trùng id bank tại thời điểm đó). Sau khóa, sửa bank không đổi các id này trong snapshot.

`exam_version_sections` copy: position, title, item_format, scoring_mode (`per_item` \| `tf_pct`), total_score, item_count, `tf_pct` (map số ý đúng → %), allow_reorder.

## Presentation (mỗi attempt)

```text
{
  itemOrder: [exam_version_item_id, ...],
  choiceOrder: { [snapshotItemId]: [snapshotChoiceId, ...] }
}
```

Payload `attempt_answers` (không chứa lời giải):

```text
MCQ:   { choiceId }
TF:    { items: [{ itemId, value: boolean }] }
SHORT: { text }
```

API làm bài không trả `is_correct`, `accepted_answers`, `solution`. Lời giải chỉ khi policy `exam_deliveries.show_solution` (`after_submit` \| `never` \| `entitlement`) cho phép, đọc từ snapshot.

## Consequences

- (+) M2 (OAuth, ToS, RBAC), M3 (3 format, lớp, file, stimulus), M4 (khung, ma trận, khóa), M5 (link, xáo, chấm) không đổi xương bảng.
- (+) Sửa khung hoặc tủ câu không đổi điểm đề đã thi.
- (−) Trùng dữ liệu snapshot + section. Đúng ADR-03.
- (−) Reset DB local một lần khi áp baseline này.
- (−) `file_attachments` không có FK nghiệp vụ — xóa file mồ côi là việc app.
- Xóa mềm chỉ trên 11 bảng gốc (`deleted_at`, `deleted_by`, `updated_at`, `updated_by`). Email, `join_code`, `share_code` unique một phần trong SQL migration vì Prisma 6 không khai báo `WHERE deleted_at IS NULL`.

## Alternatives rejected

| Phương án | Lý do bỏ |
|-----------|----------|
| Giữ migration init, ALTER từng bảng | Stub lệch tên và thiếu cụm; baseline một lần sạch hơn |
| Xáo một lần trên ExamVersion | Cả lớp thấy cùng thứ tự A–D; trái BA xáo theo thí sinh trong khi cùng một đề |
| Chấm đọc `exam_frames` sống | GV sửa thang % làm đổi điểm đề đã khóa |
| `user.role` một cột | Trái ADR-02 |
| Bảng `frozen_questions` | JSON trên item đủ; ADR-03 đã bỏ |
| Bảng session / magic link | ADR-02: Redis |
| Check constraint entitlement trong SQL | Prisma migrate sau sẽ báo drift |
| `deleted_at` trên mọi bảng | Bài làm, audit, snapshot và danh mục không được biến mất khỏi truy vấn |
