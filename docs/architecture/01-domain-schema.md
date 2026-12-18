# Domain schema P0 — ERD & invariants

> **Status:** Approved v2 · 2026-12-18 (ADR-06 Accepted) · thay sketch v1 (2026-11-24)  
> Nguồn: BA `04`, `05`, `09`, `03`, `07`, `10`, `13` · ADR-02…05 · [ADR-06](./adr/06-schema-v2.md)  
> Dictionary: [02-data-dictionary.md](./02-data-dictionary.md)  
> Prisma: `apps/api/prisma/schema.prisma` (baseline `schema_v2`, không tương thích stub)

Một database Postgres. “Owner module” là ranh giới code, không phải nhiều DB.

---

## 1. Nguyên tắc

1. Schema **agnostic môn** — lọc theo `subject_id`. Đề trộn môn: mỗi ô / mỗi câu mang môn; `exams` không có môn bắt buộc.
2. **Đ/S** = 1 `questions` + đúng 4 `question_items`. `cognitive_level` trên câu, không trên ý.
3. Short answer: `accepted_answers` + normalize. **Không** cột `tolerance`.
4. Lock ExamVersion → snapshot nội dung trên `exam_version_items` **và** snapshot cách tính trên `exam_version_sections` ([ADR-03](./adr/03-exam-version-snapshot.md), [ADR-06](./adr/06-schema-v2.md)).
5. Một delivery / `share_code` → **một** `exam_version_id` đã khóa. Không random đề theo thí sinh.
6. Xáo thứ tự câu và A–D nằm trên **attempt** (`presentation`), không phải một thứ tự chung của version.
7. Ownership là bảng code. `organization_id` nullable. GV cá nhân tạo lớp không cần org.
8. Entitlement (plan + cờ jsonb) có từ P0; UI thu tiền sau.
9. Binary → MinIO. DB chỉ `file_objects` + `file_attachments` ([ADR-05](./adr/05-file-storage-minio.md)).
10. Audit append-only. Session và magic link không vào Postgres.
11. Xóa mềm (`deleted_at`, `deleted_by`, kèm `updated_at` / `updated_by`) chỉ trên bảng gốc người dùng gỡ được mà lịch sử vẫn trỏ tới: `users`, `organizations`, `questions`, `stimuli`, `exam_frames`, `blueprints`, `exams`, `classrooms`, `exam_campaigns`, `exam_deliveries`, `file_objects`. `archived` / `disabled` / `left` / `revoked` là trạng thái nghiệp vụ, không thay `deleted_at`.

### Đọc nhanh bằng một buổi dạy

Cô Lan (chưa thuộc trung tâm) soạn phiếu câu trong tủ `questions`. Cô nhân bản khung điểm hệ thống `TN_THPT_TOAN_2025` rồi điền ma trận. Hệ thống bốc câu ra đề **draft** + đặc tả. Cô khóa: photocopy nội dung và thang điểm. Một link lớp 12A1 trỏ đúng đề đó. Mỗi học sinh có một bài làm; thứ tự câu và A–D khác nhau, bộ câu thì giống. Sửa phiếu trong tủ sau đó không đổi bài đã khóa.

---

## 2. ERD A — Identity / RBAC / Org / Entitlement / Audit

Nguồn vẽ lại: [`diagrams/erd-a-identity.mmd`](./diagrams/erd-a-identity.mmd).

```mermaid
erDiagram
  ORGANIZATIONS |o--o{ USERS : "org nullable"
  USERS ||--o{ USER_IDENTITIES : has
  USERS ||--o{ USER_CONSENTS : accepts
  USERS ||--o{ USER_SECRETS : stores
  USERS ||--o{ USER_ROLES : has
  ROLES ||--o{ USER_ROLES : grants
  ROLES ||--o{ ROLE_PERMISSIONS : includes
  PERMISSIONS ||--o{ ROLE_PERMISSIONS : in
  USERS ||--o{ USER_PERMISSIONS : extra
  PERMISSIONS ||--o{ USER_PERMISSIONS : grant
  USERS |o--o{ ENTITLEMENTS : "user side"
  ORGANIZATIONS |o--o{ ENTITLEMENTS : "org side"
  SUBSCRIPTION_PLANS ||--o{ ENTITLEMENTS : defines
  USERS |o--o{ AUDIT_LOGS : "actor nullable"

  USERS {
    uuid id PK
    string email UK "live rows"
    string password_hash "nullable OAuth"
    string display_name
    string status "active or disabled"
    uuid organization_id FK "nullable"
    timestamptz email_verified_at "nullable"
    timestamptz deleted_at "nullable"
    uuid deleted_by FK "nullable"
  }
  USER_IDENTITIES {
    uuid id PK
    uuid user_id FK
    string provider "local or google"
    string provider_subject
  }
  USER_CONSENTS {
    uuid id PK
    uuid user_id FK
    string document_code "terms or privacy"
    string document_version
    timestamptz accepted_at
  }
  USER_SECRETS {
    uuid id PK
    uuid user_id FK
    string purpose "llm_api_key"
    string ciphertext
    string last4
  }
  ROLES {
    uuid id PK
    string code UK
    string name
  }
  PERMISSIONS {
    uuid id PK
    string code UK
  }
  ORGANIZATIONS {
    uuid id PK
    string name
    timestamptz deleted_at "nullable"
    uuid deleted_by FK "nullable"
  }
  SUBSCRIPTION_PLANS {
    uuid id PK
    string code UK
    jsonb feature_flags
  }
  ENTITLEMENTS {
    uuid id PK
    uuid user_id FK "nullable"
    uuid organization_id FK "nullable"
    uuid plan_id FK
    string status
    timestamptz valid_until "nullable"
  }
  AUDIT_LOGS {
    uuid id PK
    timestamptz occurred_at
    uuid actor_user_id FK "nullable"
    string action_code
    string entity_type
    string entity_id
    jsonb before
    jsonb after
    string request_id "nullable"
  }
  APP_SETTINGS {
    string key PK
    jsonb value
  }
```

`user_roles` và `role_permissions`, `user_permissions` là khóa kép. Menu/API nhìn **union permission**, không nhìn tên role (ADR-04).

---

## 3. ERD B — Taxonomy + Bank + Files

Nguồn vẽ lại: [`diagrams/erd-b-bank.mmd`](./diagrams/erd-b-bank.mmd). `file_attachments.entity_id` không có FK.

```mermaid
erDiagram
  SUBJECTS ||--o{ TOPICS : contains
  TOPICS |o--o{ TOPICS : "parent L1-L2"
  SUBJECTS ||--o{ QUESTIONS : owns
  TOPICS ||--o{ QUESTIONS : primary
  QUESTIONS ||--o{ QUESTION_TOPICS : tagged
  TOPICS ||--o{ QUESTION_TOPICS : on
  GRADE_LEVELS ||--o{ QUESTION_GRADES : on
  QUESTIONS ||--o{ QUESTION_GRADES : spans
  COGNITIVE_LEVELS ||--o{ QUESTIONS : level
  ITEM_FORMATS ||--o{ QUESTIONS : format
  OWNERSHIP_LAYERS ||--o{ QUESTIONS : layer
  COMPETENCIES |o--o{ QUESTIONS : optional
  STIMULI |o--o{ QUESTIONS : optional
  QUESTIONS ||--o{ QUESTION_ITEMS : has
  QUESTION_ITEMS ||--o{ CHOICES : has
  QUESTION_ITEMS ||--o{ ACCEPTED_ANSWERS : has
  FILE_OBJECTS ||--o{ FILE_ATTACHMENTS : linked
  FILE_OBJECTS |o--o{ IMPORT_JOBS : "source file"
  USERS ||--o{ IMPORT_JOBS : "P1 stub"

  SUBJECTS {
    uuid id PK
    string code UK
    string name
  }
  TOPICS {
    uuid id PK
    uuid subject_id FK
    uuid parent_id FK "nullable"
    string code
    int depth "1 or 2"
    string curriculum_code "GDPT2018"
    boolean elective
  }
  GRADE_LEVELS {
    string code PK
    string name
  }
  COGNITIVE_LEVELS {
    string code PK "NB TH VD VDC"
  }
  ITEM_FORMATS {
    string code PK "MCQ_SINGLE TRUE_FALSE_GROUP SHORT_ANSWER"
  }
  OWNERSHIP_LAYERS {
    string code PK "personal center system secret"
  }
  COMPETENCIES {
    string code PK "TD GQ MH"
  }
  QUESTIONS {
    uuid id PK
    uuid subject_id FK
    uuid primary_topic_id FK
    string item_format FK
    string cognitive_level FK
    string ownership_layer FK
    string status
    boolean practice_eligible
    uuid stimulus_id FK "nullable"
    uuid created_by FK
    uuid organization_id FK "nullable"
    text stem
    text solution "nullable"
    text yccd "nullable"
    timestamptz deleted_at "nullable"
    uuid deleted_by FK "nullable"
  }
  QUESTION_GRADES {
    uuid question_id PK
    string grade_code PK
  }
  QUESTION_TOPICS {
    uuid question_id PK
    uuid topic_id PK
    boolean is_primary
  }
  STIMULI {
    uuid id PK
    uuid subject_id FK
    text content
    string bundle_policy "atomic or shared"
    timestamptz deleted_at "nullable"
    uuid deleted_by FK "nullable"
  }
  QUESTION_ITEMS {
    uuid id PK
    uuid question_id FK
    int position
    boolean correct_tf "nullable"
    text explanation "nullable"
  }
  CHOICES {
    uuid id PK
    uuid question_item_id FK
    string label
    boolean is_correct
  }
  ACCEPTED_ANSWERS {
    uuid id PK
    uuid question_item_id FK
    string value_normalized
    jsonb aliases
  }
  FILE_OBJECTS {
    uuid id PK
    string bucket
    string object_key UK
    string mime
    bigint size_bytes
    string checksum
    timestamptz deleted_at "nullable"
    uuid deleted_by FK "nullable"
  }
  FILE_ATTACHMENTS {
    uuid id PK
    uuid file_id FK
    string entity_type
    uuid entity_id "no FK"
    string role "stem audio import"
  }
  IMPORT_JOBS {
    uuid id PK
    uuid created_by FK
    string status "pending done failed"
    uuid source_file_id FK "nullable"
    jsonb result "nullable"
  }
```

Mã `cognitive_levels`, `item_formats`, `ownership_layers`, `grade_levels`, `competencies` là bảng PK = code. `competency_code` trên câu nullable.

**Ràng buộc format (app, có test khi tới M3)**

| Format | Items | Đáp án |
|--------|-------|--------|
| `MCQ_SINGLE` | 1 | 4 choices, đúng đúng 1 |
| `TRUE_FALSE_GROUP` | đúng 4 | `correct_tf` mỗi ý; không level riêng |
| `SHORT_ANSWER` | 1 | ≥1 `accepted_answers`; `answer_type` number \| string \| expression |

`file_attachments` không FK tới câu/stimulus. Index `(entity_type, entity_id)`.

---

## 4. ERD C — Frame / Blueprint / Exam / Spec

Nguồn vẽ lại: [`diagrams/erd-c-exam.mmd`](./diagrams/erd-c-exam.mmd).

```mermaid
erDiagram
  EXAM_FRAMES ||--o{ EXAM_FRAME_SECTIONS : has
  EXAM_FRAMES ||--o{ BLUEPRINT_TEMPLATES : "default frame"
  BLUEPRINT_TEMPLATES |o--o{ EXAM_FRAMES : "clone origin"
  EXAM_FRAMES ||--o{ BLUEPRINTS : uses
  BLUEPRINT_TEMPLATES |o--o{ BLUEPRINTS : optional
  BLUEPRINTS ||--o{ BLUEPRINT_CELLS : has
  EXAM_FRAME_SECTIONS ||--o{ BLUEPRINT_CELLS : "fills section"
  SUBJECTS ||--o{ BLUEPRINT_CELLS : "cell subject"
  TOPICS ||--o{ BLUEPRINT_CELLS : topic
  BLUEPRINTS |o--o{ EXAM_VERSIONS : "null if picked"
  EXAMS ||--o{ EXAM_VERSIONS : versions
  EXAM_VERSIONS ||--o{ EXAM_VERSION_SECTIONS : "score copy"
  EXAM_FRAME_SECTIONS |o--o{ EXAM_VERSION_SECTIONS : trace
  EXAM_VERSIONS ||--o| EXAM_SPECS : spec
  EXAM_SPECS ||--o{ EXAM_SPEC_ROWS : rows
  EXAM_VERSIONS ||--o{ EXAM_VERSION_ITEMS : contains
  EXAM_VERSION_SECTIONS ||--o{ EXAM_VERSION_ITEMS : in
  QUESTIONS ||--o{ EXAM_VERSION_ITEMS : "audit ref"
  BLUEPRINT_CELLS |o--o{ EXAM_VERSION_ITEMS : "from cell"

  EXAM_FRAMES {
    uuid id PK
    string name
    uuid subject_id FK "nullable if multi"
    boolean is_system
    uuid created_by FK "nullable"
    uuid origin_template_id FK "nullable"
    timestamptz deleted_at "nullable"
    uuid deleted_by FK "nullable"
  }
  EXAM_FRAME_SECTIONS {
    uuid id PK
    uuid frame_id FK
    int position
    string item_format
    string scoring_mode "per_item or tf_pct"
    numeric total_score
    int item_count
    jsonb tf_pct "nullable"
  }
  BLUEPRINT_TEMPLATES {
    uuid id PK
    string code UK
    uuid default_frame_id FK
    uuid subject_id FK "nullable"
  }
  BLUEPRINTS {
    uuid id PK
    uuid frame_id FK
    uuid template_id FK "nullable"
    string granularity "COARSE or FINE"
    string status "draft or ready"
    timestamptz deleted_at "nullable"
    uuid deleted_by FK "nullable"
  }
  BLUEPRINT_CELLS {
    uuid id PK
    uuid blueprint_id FK
    uuid section_id FK
    uuid subject_id FK
    uuid topic_id FK
    string cognitive_level
    string item_format
    int count
    jsonb extra_filters
  }
  EXAMS {
    uuid id PK
    string title
    int duration_sec
    string source "generated or picked"
    string ownership_layer
    uuid created_by FK
    uuid organization_id FK "nullable"
    timestamptz deleted_at "nullable"
    uuid deleted_by FK "nullable"
  }
  EXAM_VERSIONS {
    uuid id PK
    uuid exam_id FK
    uuid blueprint_id FK "nullable"
    string status "draft or locked"
    boolean shuffle_items
    boolean shuffle_choices
    timestamptz locked_at "nullable"
  }
  EXAM_VERSION_SECTIONS {
    uuid id PK
    uuid exam_version_id FK
    uuid frame_section_id FK "nullable"
    int position
    string scoring_mode
    numeric total_score
    jsonb tf_pct "nullable"
  }
  EXAM_VERSION_ITEMS {
    uuid id PK
    uuid exam_version_id FK
    uuid section_id FK
    uuid question_id FK
    uuid blueprint_cell_id FK "nullable"
    int position
    numeric score_max
    jsonb content_snapshot "required when locked"
    uuid stimulus_id "denormalized no FK"
  }
  EXAM_SPECS {
    uuid id PK
    uuid exam_version_id UK
    string status "draft or locked"
  }
  EXAM_SPEC_ROWS {
    uuid id PK
    uuid exam_spec_id FK
    int position
    int section_position
    text yccd
    string topic_label
    uuid question_id FK
    numeric score_max
  }
```

Khung `is_system` không sửa tại chỗ. “Dùng template” nhân bản frame + sections, blueprint trỏ bản sao. `blueprint_id` null = chọn tay.

---

## 5. ERD D — Delivery + Attempt + Result

Nguồn vẽ lại: [`diagrams/erd-d-delivery.mmd`](./diagrams/erd-d-delivery.mmd).

```mermaid
erDiagram
  USERS ||--o{ CLASSROOMS : creates
  ORGANIZATIONS |o--o{ CLASSROOMS : "org nullable"
  CLASSROOMS ||--o{ ENROLLMENTS : has
  USERS ||--o{ ENROLLMENTS : joins
  USERS ||--o{ EXAM_CAMPAIGNS : creates
  CLASSROOMS |o--o{ EXAM_CAMPAIGNS : optional
  EXAM_CAMPAIGNS |o--o{ EXAM_DELIVERIES : "optional cover"
  EXAM_VERSIONS ||--o{ EXAM_DELIVERIES : "one locked version"
  CLASSROOMS |o--o{ EXAM_DELIVERIES : optional
  EXAM_DELIVERIES ||--o{ ATTEMPTS : opens
  USERS ||--o{ ATTEMPTS : takes
  EXAM_VERSIONS ||--o{ ATTEMPTS : on
  ATTEMPTS ||--o{ ATTEMPT_ANSWERS : has
  EXAM_VERSION_ITEMS ||--o{ ATTEMPT_ANSWERS : targets
  ATTEMPTS ||--o{ ATTEMPT_SCORES : scored
  EXAM_VERSION_SECTIONS ||--o{ ATTEMPT_SCORES : per_section

  CLASSROOMS {
    uuid id PK
    string name
    uuid organization_id FK "nullable"
    uuid created_by FK
    string join_code UK "live rows"
    timestamptz deleted_at "nullable"
    uuid deleted_by FK "nullable"
  }
  ENROLLMENTS {
    uuid id PK
    uuid classroom_id FK
    uuid user_id FK
    string role "student or teacher"
    string status "active or left"
  }
  EXAM_CAMPAIGNS {
    uuid id PK
    string title
    uuid created_by FK
    uuid classroom_id FK "nullable"
    timestamptz opens_at "nullable"
    timestamptz closes_at "nullable"
    timestamptz deleted_at "nullable"
    uuid deleted_by FK "nullable"
  }
  EXAM_DELIVERIES {
    uuid id PK
    uuid exam_version_id FK
    uuid campaign_id FK "nullable"
    uuid classroom_id FK "nullable"
    string share_code UK "live rows"
    string mode "exam or practice"
    int max_attempts
    string show_solution "after_submit never entitlement"
    timestamptz deleted_at "nullable"
    uuid deleted_by FK "nullable"
  }
  ATTEMPTS {
    uuid id PK
    uuid delivery_id FK
    uuid exam_version_id FK
    uuid user_id FK
    string status
    jsonb presentation "per student shuffle"
    jsonb meta
    string active_slot UK "nullable"
    numeric total_score "nullable"
  }
  ATTEMPT_ANSWERS {
    uuid id PK
    uuid attempt_id FK
    uuid exam_version_item_id FK
    jsonb payload "choiceId or tf items or text"
    boolean is_correct "nullable"
    numeric score "nullable"
  }
  ATTEMPT_SCORES {
    uuid id PK
    uuid attempt_id FK
    uuid exam_version_section_id FK
    numeric score
    jsonb detail
  }
```

`exam_campaigns` là bìa gom nhiều link (đợt thi). Link cá nhân không cần campaign.

---

## 6. Invariants

- Đề `locked`: mọi item có `content_snapshot`; mọi section điểm nằm trên `exam_version_sections`. Chấm và hiển thị đề không join `questions` / `exam_frames` để lấy đáp án hoặc thang %.
- `share_code` trỏ đúng một version **locked**.
- Trong một version không trùng `question_id`.
- Stimulus `atomic`: mọi câu anh em `approved` (cùng `stimulus_id`) phải có mặt trên version trước khi khóa.
- MCQ / Đ/S / short như bảng §3. Đúng một `primary_topic_id`. Chủ đề chính cũng có mặt trong cách lọc: ô ma trận khớp `question_topics` **hoặc** primary (app ghi primary vào `question_topics` khi tạo câu).
- Thi chính thức chỉ bốc `status = approved` và không lấy `secret`. Luyện được thêm `practice_eligible`.
- Một attempt `in_progress` mỗi `(user, delivery)`: `active_slot` set khi bắt đầu, `NULL` khi nộp.
- Đáp án không chứa lời giải. `presentation.choiceOrder` dùng id trong snapshot.
- Audit không update/delete dòng. `actor_user_id` null hợp lệ.
- Danh sách thường chỉ lấy dòng `deleted_at IS NULL`. Email, `join_code`, `share_code` unique trong tập dòng đó (index một phần). Khung `is_system` không set `deleted_at`.
- Entitlement: đúng một trong `user_id` / `organization_id`.

---

## 7. Hợp đồng JSON

### 7.1. `content_snapshot`

Xem [ADR-06](./adr/06-schema-v2.md) § Snapshot. Id ý và choice là id copy lúc khóa.

### 7.2. `attempts.presentation`

```text
{
  itemOrder: uuid[],
  choiceOrder: { [snapshotItemId]: uuid[] }
}
```

`itemOrder` là `exam_version_item.id` (hàng trên đề, không phải id câu bank). Khối stimulus `atomic` xáo cả khối, không xé ý trong cụm ra hai đầu đề.

### 7.3. `attempt_answers.payload`

```text
MCQ:   { "choiceId": "<snapshot choice id>" }
TF:    { "items": [{ "itemId": "<snapshot item id>", "value": true }] }
SHORT: { "text": "0.5" }
```

### 7.4. `exam_frame_sections.tf_pct` / bản copy trên version

```text
{ "1": 10, "2": 25, "3": 50, "4": 100 }
```

Số là **phần trăm** điểm câu. Điểm câu = percent/100 × (total_score / item_count). Nằm trên phần, không trên câu trong tủ.

### 7.5. `subscription_plans.feature_flags`

Object tự do. Seed `free`: `{ "solution.view": false }`. Quota để trống đến khi có UI.

---

## 8. Trạng thái

| Entity | States |
|--------|--------|
| Question | `draft` → `in_review` → `approved` / `rejected` → `archived` |
| Blueprint | `draft` \| `ready` |
| ExamVersion | `draft` → `locked` |
| ExamSpec | `draft` → `locked` (cùng lúc version) |
| Attempt | `in_progress` → `submitted` \| `auto_submitted` |
| ImportJob | `pending` \| `done` \| `failed` (chưa worker) |

---

## 9. Index nóng

- Tồn kho: `(subject_id, item_format, cognitive_level, status, ownership_layer)`.
- Delivery: `share_code` unique khi `deleted_at` null (`exam_deliveries_share_code_active_uidx`). Email và `join_code` cùng kiểu.
- Attempt đang làm: `active_slot` unique.
- Audit: `(actor_user_id, occurred_at)`, `(entity_type, entity_id, occurred_at)`, `(action_code, occurred_at)`.
- File: unique `(bucket, object_key)`; attachment `(entity_type, entity_id)`.

Full-text stem (`stem_normalized`) là cột sẵn; index `pg_trgm` để M3, không bắt baseline này.

---

## 10. Anti-patterns

- Chấm hoặc render đề đã khóa từ bảng `questions` / `choices` / `exam_frames`.
- Lưu đáp án là chữ cái A–D đang hiện trên màn hình.
- Gắn thang % Đ/S lên từng câu trong bank.
- Bắt `exams.subject_id` một giá trị khi đề trộn môn.
- Bắt `organization_id` để GV tạo lớp hoặc câu `personal`.
- Bảng session, magic link, tolerance, essay/rubric, `exam_sessions`, ranking ở P0.
- Nhét binary hoặc API key thô vào Postgres (`user_secrets.ciphertext` only).
- Coi `admin.all` là bypass trong guard. Guard đòi đủ mã; seed gán mọi permission cho role `admin`.

---

## 11. Cố ý chưa có

- `ExamSession` (ca/phòng)
- Proctoring table (dùng `attempts.meta` sau)
- ESSAY / rubric / audio player (audio chỉ là `file_attachments.role = audio` khi có file)
- UI billing, worker AI (`import_jobs` để trống)
- Resource grant cho `secret` ngoài snapshot đề đã giao

---

## 12. Draw.io

Sheet ERD A–D và module deps trong [`diagrams/`](./diagrams/) là **schema v2**, cùng nội dung Mermaid ở trên. Compose topology không đổi. Mở lại bằng cách dán file `.mmd` vào diagrams.net.
