---
name: Schema v2 design
overview: Chốt schema Postgres v2 (thay stub init) đủ demo P0, user thật, và các điểm cắm P1 — kèm cách đọc schema qua một buổi dạy thật của cô Lan — rồi mới viết ADR, Prisma, seed và AuditPort.
todos:
  - id: m11-docs
    content: Viết 01-domain-schema v2, ADR-06, data dictionary (ERD, invariants, snapshot/presentation, owner module)
    status: completed
  - id: m12-prisma
    content: Thay schema.prisma, baseline migration từ zero, seed RBAC + taxonomy Toán + template khung TN + plan free, reset DB local
    status: completed
  - id: m13-audit
    content: AuditPort + Prisma adapter + action codes; gắn ghi settings và gán role/permission; test
    status: completed
isProject: false
---

# Schema v2 — thiết kế chuẩn trước khi code

Nguồn đã đối chiếu: BA chốt (`00-QUYET-DINH` → `09` → `06` → `03` `04` `05` `07` `10` `13`), ADR-02…05, sketch [docs/architecture/01-domain-schema.md](docs/architecture/01-domain-schema.md), Prisma stub [apps/api/prisma/schema.prisma](apps/api/prisma/schema.prisma) (chỉ `users`/RBAC, `subjects`/`topics`, `app_settings`). Stub **bị thay**, DB local reset + seed lại (đúng [M1](docs/plan/milestones/M1-schema-v2.md)).

Skeleton v1 giữ lại. Những lỗ sau **bắt buộc** vá trong v2, nếu không M3–M5 sẽ migrate đau:

- Câu bắt buộc **nhiều lớp** (`grade_levels[]` trong BA `05`) — sketch không có.
- Chấm điểm phải đọc **bản sao khung lúc khóa**, không đọc `exam_frames` đang sống (GV sửa khung sau không được đổi điểm đề cũ).
- Cả lớp **cùng một đề đã khóa**, nhưng **thứ tự câu và A–D xáo theo từng học sinh**. Đáp án lưu id phương án, không lưu chữ cái đang hiện.
- Lớp của GV cá nhân: `organization_id` **nullable**, có `created_by`. Sketch bắt org.
- Google login: `password_hash` nullable + bảng `user_identities`. Magic link / session vẫn Redis, không thêm bảng.
- Lời giải, YCCĐ, stimulus “cả cụm đi cùng nhau”, campaign vs link, audit, gói — sketch thiếu hoặc chỉ để trong đầu.

Không thêm bảng: `exam_sessions`, essay/rubric, tolerance, proctoring riêng, ranking. Tab-blur sau này nhét `attempts.meta` jsonb.

---

## Đọc schema qua một buổi thật

**Cô Lan** dạy Toán 12, chưa thuộc trung tâm (`users.organization_id = null`). Cô có role `teacher` (gói permission). **Minh** là học sinh lớp **12A1**.

1. **Tủ hồ sơ môn** — `subjects` (Toán), `topics` cây L1/L2 (Khảo sát hàm số → cực trị), `grade_levels` (10/11/12), mã `cognitive_levels` (NB/TH/VD/VDC), `item_formats` (MCQ / Đ-S 4 ý / trả lời ngắn). Giống mục lục sách, không phải đề.
2. **Tủ câu của cô** — mỗi `questions` là một phiếu: môn, mức của **cả câu**, lớp 11 và 12 (`question_grades`), chủ đề chính, lớp sở hữu `personal`, trạng thái `approved`. MCQ có 4 `choices` (đúng đúng một). Đ/S là **một phiếu + đúng 4 ý** (`question_items.correct_tf`), không có mức riêng từng ý. Trả lời ngắn là danh sách đáp án đã chuẩn hóa, không có sai số. Hình hình học nằm MinIO; DB chỉ có `file_objects` + `file_attachments`. Đoạn dẫn chung là `stimuli`. Đọc hiểu Anh: `bundle_policy = atomic` — bốc một ý thì phải lấy cả cụm, không xé đôi.
3. **Khung điểm** — template `TN_THPT_TOAN_2025` là khung hệ thống đóng băng. Cô bấm dùng → **nhân bản** khung cho riêng cô (sửa khung không đụng template người khác). Phần I: 12 câu MCQ, 3 điểm, chia đều. Phần II: 4 câu Đ/S, thang 10/25/50/100% theo số ý đúng. Phần III: 6 câu ngắn, 3 điểm. Thang % nằm trên **phần**, không nằm trên từng câu trong tủ.
4. **Ma trận** — `blueprints.granularity = COARSE`: “Hàm số, mức TH, MCQ, 2 câu”. FINE thì ô trỏ topic L2 (cực trị). Ô ghi `subject_id` nên một đề trộn Toán+Lý được, không cần cột môn bắt buộc trên đề. Thiếu tồn kho thì không sinh đề cụt.
5. **Bản photocopy** — bốc xong ra `exam_versions` **draft** + `exam_specs` (đặc tả: vị trí, YCCĐ, câu nào). Cô đổi một câu cùng ô, sửa câu chữ YCCĐ, bật xáo. **Khóa**: copy nguyên stem, đáp án, 4 ý, stimulus, lời giải vào `content_snapshot`; copy luôn cách tính điểm sang `exam_version_sections`. Sửa phiếu trong tủ sau đó không đổi đề này. Muốn sửa đề đã có bài làm → version mới.
6. **Phát đề** — `exam_deliveries` là **một link** (`share_code`) trỏ **đúng một** version đã khóa, chế độ thi hoặc luyện, giờ mở/đóng, gắn lớp 12A1. `exam_campaigns` chỉ là bìa “Thi thử tháng 12” gom nhiều link; link cá nhân không cần bìa. Không random đề theo từng em trong cùng link.
7. **Bài làm** — Minh mở link → một `attempts`. `presentation` jsonb nhớ thứ tự câu và thứ tự A–D **của riêng Minh**. Bạn cùng lớp thấy thứ tự khác, cùng các câu. Autosave vào `attempt_answers.payload` theo id lựa chọn / id ý Đ-S / chuỗi đã gõ. Hết giờ nộp theo `ClockPort`. Chấm chỉ đọc snapshot + section đã copy. Điểm từng phần: `attempt_scores`. Lời giải trong snapshot; API chỉ trả khi policy link (`after_submit` / `never` / `entitlement`) cho phép — bản ghi đáp án không chứa lời giải.
8. **Sau này không đụng lại xương** — gói Free/Pro là `subscription_plans.feature_flags` + `entitlements` (user hoặc org). AI import: `import_jobs` + `user_secrets` (ciphertext, không lưu key thô), chưa có worker. Audio: cùng `file_attachments`, `role = audio`. Trung tâm: điền `organization_id`, chưa cần màn `/app/org`.

```mermaid
flowchart LR
  bank[Phieu cau trong tu]
  frame[Khung diem]
  matrix[Ma tran]
  draft[De draft va dac ta]
  locked[De khoa snapshot]
  link[Mot link mot de]
  attempt[Bai lam tung em]
  bank --> matrix
  frame --> matrix
  matrix --> draft
  draft --> locked
  locked --> link
  link --> attempt
```

---

## Quy tắc không được phá (invariants)

- Đề đã `locked`: snapshot bắt buộc; chấm và hiển thị đề **không** join `questions` để lấy đáp án.
- Một `share_code` ↔ một `exam_version_id` đã khóa.
- Trong một version không trùng `question_id`. Stimulus `atomic`: thiếu anh em trong cụm thì không khóa.
- MCQ: 1 item, 4 choice, đúng 1. Đ/S: đúng 4 item, `correct_tf` từng ý, mức trên câu. Short: ≥1 accepted answer, không cột tolerance.
- Một attempt `in_progress` trên một delivery: cột `active_slot` (ví dụ `userId:deliveryId`) unique, xóa khi nộp — unique một phần mà Prisma vẫn hiểu.
- Đúng một chủ đề chính mỗi câu (cột `primary_topic_id`).
- `secret`: không hiện trong tồn kho; chỉ xuất hiện trong snapshot của đề đã giao. Chưa cần bảng grant.
- Luyện vs thi chính thức: thi chỉ bốc `status = approved`. Luyện thêm câu `practice_eligible` (không thêm trạng thái thứ sáu).
- Audit append-only. Session và token magic link **không** vào Postgres.
- Xóa mềm (`deleted_at` / `deleted_by`) chỉ trên hồ sơ người dùng gỡ được: user, tổ chức, câu, ngữ liệu, khung, ma trận, đề, lớp, đợt thi, link giao, file. Không đặt lên audit, bài làm, snapshot đã khóa, danh mục, hay bảng con.

---

## Cụm bảng và module sở hữu

Giữ một `schema.prisma`. Owner là ranh giới code (M2–M5), không phải nhiều database.

- **identity:** `users`, `user_identities`, `user_consents` (ToS/Privacy + version), `organizations`, RBAC hiện có (`user_roles`, `role_permissions`, `user_permissions`), `user_secrets` (purpose + ciphertext + last4).
- **settings:** `app_settings` (giữ).
- **audit:** `audit_logs` (actor, action_code, entity_type/id, before/after jsonb, request_id, occurred_at). Index actor+thời gian, entity+thời gian, action+thời gian.
- **entitlement:** `subscription_plans`, `entitlements` (user **hoặc** org, `valid_until`, status). Seed plan `free` với cờ jsonb (`solution.view`, quota để trống).
- **taxonomy:** thêm `grade_levels`, `competencies` (optional), `ownership_layers`, `cognitive_levels`, `item_formats` (PK = code). `topics.curriculum_code` mặc định `GDPT2018`.
- **files:** `file_objects` (bucket, key, mime, size, checksum) + `file_attachments` (entity_type, entity_id, role, position). Không FK đa hình — cố ý.
- **bank:** `stimuli`, `questions`, `question_items`, `choices`, `accepted_answers`, `question_topics`, `question_grades`. Index tồn kho `(subject_id, item_format, cognitive_level, status)`.
- **blueprint:** `exam_frames` (`is_system`, `created_by`), `exam_frame_sections`, `blueprint_templates`, `blueprints`, `blueprint_cells` (`extra_filters` jsonb cho competency/tag sau).
- **exam:** `exams` (không bắt môn duy nhất; `source = generated | picked`), `exam_versions`, `exam_version_sections`, `exam_version_items`, `exam_specs`, `exam_spec_rows`. `blueprint_id` null = chọn tay.
- **delivery:** `classrooms`, `enrollments`, `exam_campaigns`, `exam_deliveries`.
- **result:** `attempts`, `attempt_answers`, `attempt_scores`.
- **P1 trống:** `import_jobs` (status, file, user, result jsonb). Không worker, không UI.

Hợp đồng JSON snapshot (ghi trong ADR-06, bám ADR-03): `subject_id`, format, level, stem, stimulus, `items[]` (choices hoặc correct_tf hoặc accepted_answers), solution, score_max, yccd. Đ/S = 1 dòng + 4 ý.

`presentation` trên attempt: thứ tự `exam_version_item_id` và, với MCQ, thứ tự `choice_id`. Payload đáp án dùng các id đó.

Seed: role `student | teacher | center_admin | content_admin` (ADR-02) **và** giữ `admin` + `admin.all` cho team. Permission bổ sung code sẽ dùng tới M5 (`bank.review`, `class.manage`, `taxonomy.write`, `settings.write`, `user.role.grant`) trong [packages/shared/src/permissions.ts](packages/shared/src/permissions.ts) — guard hiện đòi đủ mã, không có bypass ngầm. Student: `exam.create` + `bank.read` (tự ra đề, không ghi tủ chung — BA `05`). Taxonomy Toán L1/L2 từ BA `10`. Một template khung TN Toán 2025 (3 phần, trần 3+4+3, thang Đ/S 10/25/50/100).

---

## Cách làm (sau khi duyệt plan)

### M1.1 — Doc là SoT

- Viết lại [docs/architecture/01-domain-schema.md](docs/architecture/01-domain-schema.md) thành v2: ERD cụm, invariants, anti-pattern, owner module, hợp đồng snapshot/presentation.
- Thêm [docs/architecture/adr/06-schema-v2.md](docs/architecture/adr/06-schema-v2.md) (Accepted khi bạn Approve): khác biệt vs sketch v1, quyết định xáo theo attempt, copy khung lúc khóa, org nullable, reset DB.
- Dictionary ngắn một file `docs/architecture/02-data-dictionary.md`: bảng → module. Không vẽ Draw.io trong slice này trừ khi bạn yêu cầu.

### M1.2 — Prisma + reset + seed

- Thay [apps/api/prisma/schema.prisma](apps/api/prisma/schema.prisma). Xóa migration stub, một baseline mới (chưa có prod).
- Điểm số `Decimal`. Trạng thái vòng đời dùng enum Prisma. Mã nghiệp vụ (format, mức, ownership) là bảng code, để thêm ESSAY/audio sau không cần enum mới cho mọi thứ.
- `prisma migrate reset` local, seed idempotent. README api một đoạn: schema v2 phá DB local.
- Chưa có use-case Bank/Exam. Taxonomy repository hiện tại chỉ cần còn khớp `topics`/`subjects`.

### M1.3 — Audit sống

- `modules/audit`: `AuditPort.record` + adapter Prisma, gọi **trong** `TransactionPort.run` của service (cùng rule Clock/Tx đã có).
- Action codes trong `packages/shared`.
- Gắn vào chỗ ghi `app_settings` và một đường gán role/permission (service identity mỏng hoặc hàm seed-level có test). Không UI audit.
- Test: ghi settings đổi `before/after`; thiếu actor hệ thống vẫn ghi được (`actor_user_id` null).

Human Approve: bạn tick ADR-06 + [docs/plan/README.md](docs/plan/README.md). Trước Approve không mở M2.

**Ngoài M1:** UI, generate đề, chấm thật, OAuth, Playwright. Schema chỉ tạo chỗ cho chúng.