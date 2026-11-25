# Domain schema P0 — ERD & invariants

> **Status:** Draft v1 · 2026-11-24  
> Nguồn: BA `04`, `05`, `09`, `03`, `07` · ADR-02…05  
> Diagrams: Mermaid dưới đây + Draw.io (MCP) trong [`diagrams/`](./diagrams/)

---

## 1. Nguyên tắc mô hình

1. Schema **agnostic môn** — `subject_id` everywhere cần filter.  
2. **Đ/S** = 1 `questions` + đúng 4 `question_items`; `cognitive_level` trên câu.  
3. Short answer thi: `accepted_answers` + normalize; **không** cột `tolerance`.  
4. Lock ExamVersion → **snapshot** trên `exam_version_items` ([ADR-03](./adr/03-exam-version-snapshot.md)).  
5. Delivery/link → **một** `exam_version_id`.  
6. Ownership layer = bảng động; `organization_id` nullable từ đầu.  
7. Entitlement stub sớm; UI billing sau.  
8. File binary → MinIO; DB chỉ metadata ([ADR-05](./adr/05-file-storage-minio.md)).

---

## 2. ERD A — Identity / RBAC / Org / Entitlement stub

```mermaid
erDiagram
  USERS ||--o{ USER_ROLES : has
  ROLES ||--o{ USER_ROLES : grants
  ROLES ||--o{ ROLE_PERMISSIONS : includes
  PERMISSIONS ||--o{ ROLE_PERMISSIONS : in
  USERS ||--o{ USER_PERMISSIONS : override
  PERMISSIONS ||--o{ USER_PERMISSIONS : grant
  ORGANIZATIONS ||--o{ USERS : "member optional"
  ORGANIZATIONS ||--o{ CLASSROOMS : has
  CLASSROOMS ||--o{ ENROLLMENTS : has
  USERS ||--o{ ENROLLMENTS : joins
  USERS ||--o{ ENTITLEMENTS : has
  SUBSCRIPTION_PLANS ||--o{ ENTITLEMENTS : defines

  USERS {
    uuid id PK
    string email UK
    string password_hash
    string display_name
    uuid organization_id FK "nullable"
    timestamptz created_at
  }
  ROLES {
    uuid id PK
    string code UK "student|teacher|..."
    string name
  }
  PERMISSIONS {
    uuid id PK
    string code UK "exam.create|..."
  }
  USER_ROLES {
    uuid user_id FK
    uuid role_id FK
  }
  ROLE_PERMISSIONS {
    uuid role_id FK
    uuid permission_id FK
  }
  USER_PERMISSIONS {
    uuid user_id FK
    uuid permission_id FK
  }
  ORGANIZATIONS {
    uuid id PK
    string name
  }
  CLASSROOMS {
    uuid id PK
    uuid organization_id FK
    string name
  }
  ENROLLMENTS {
    uuid id PK
    uuid classroom_id FK
    uuid user_id FK
  }
  SUBSCRIPTION_PLANS {
    uuid id PK
    string code
    jsonb feature_flags
  }
  ENTITLEMENTS {
    uuid id PK
    uuid user_id FK
    uuid plan_id FK
    timestamptz valid_until
  }
```

---

## 3. ERD B — Taxonomy + Bank + Files

```mermaid
erDiagram
  SUBJECTS ||--o{ TOPICS : contains
  TOPICS ||--o{ TOPICS : "parent L1-L2"
  SUBJECTS ||--o{ QUESTIONS : owns
  OWNERSHIP_LAYERS ||--o{ QUESTIONS : classifies
  USERS ||--o{ QUESTIONS : created_by
  STIMULI ||--o{ QUESTIONS : "optional bundle"
  QUESTIONS ||--o{ QUESTION_ITEMS : has
  QUESTION_ITEMS ||--o{ CHOICES : has
  QUESTION_ITEMS ||--o{ ACCEPTED_ANSWERS : has
  QUESTIONS ||--o{ QUESTION_TOPICS : tagged
  TOPICS ||--o{ QUESTION_TOPICS : on
  FILES ||--o{ STIMULI : media
  FILES ||--o{ QUESTIONS : media

  SUBJECTS {
    uuid id PK
    string code UK
    string name
  }
  TOPICS {
    uuid id PK
    uuid subject_id FK
    uuid parent_id FK "nullable L1"
    string code
    string name
    int depth "1=L1 2=L2"
  }
  COGNITIVE_LEVELS {
    string code PK "NB|TH|VD|VDC"
  }
  ITEM_FORMATS {
    string code PK "MCQ_SINGLE|TRUE_FALSE_GROUP|SHORT_ANSWER"
  }
  OWNERSHIP_LAYERS {
    string code PK "personal|center|system|secret"
  }
  STIMULI {
    uuid id PK
    uuid subject_id FK
    text content
    uuid file_id FK "nullable"
  }
  QUESTIONS {
    uuid id PK
    uuid subject_id FK
    string item_format
    string cognitive_level
    string ownership_layer
    string status "draft|in_review|approved|..."
    uuid stimulus_id FK "nullable"
    uuid created_by FK
    uuid organization_id FK "nullable"
    text stem
    string language
  }
  QUESTION_ITEMS {
    uuid id PK
    uuid question_id FK
    int position "1..4 for TF"
    text stem_idea "nullable MCQ"
    boolean correct_tf "TF only"
  }
  CHOICES {
    uuid id PK
    uuid question_item_id FK
    string label "A-D"
    text content
    boolean is_correct
  }
  ACCEPTED_ANSWERS {
    uuid id PK
    uuid question_item_id FK
    string value_normalized
    jsonb aliases
  }
  QUESTION_TOPICS {
    uuid question_id FK
    uuid topic_id FK
    boolean is_primary
  }
  FILES {
    uuid id PK
    string bucket
    string object_key
    string mime
    bigint size
    string checksum
  }
```

**Ràng buộc app-level**

| Format | Items | Choices / answers |
|--------|-------|-------------------|
| `MCQ_SINGLE` | 1 item | 4 choices, đúng đúng 1 |
| `TRUE_FALSE_GROUP` | đúng 4 items | `correct_tf` mỗi ý; không level riêng |
| `SHORT_ANSWER` | 1 item | ≥1 `accepted_answers`; không tolerance |

---

## 4. ERD C — Frame / Blueprint / Exam / Spec

```mermaid
erDiagram
  EXAM_FRAMES ||--o{ EXAM_FRAME_SECTIONS : has
  BLUEPRINT_TEMPLATES ||--o{ BLUEPRINTS : instantiates
  EXAM_FRAMES ||--o{ BLUEPRINTS : uses
  BLUEPRINTS ||--o{ BLUEPRINT_CELLS : has
  SUBJECTS ||--o{ BLUEPRINT_CELLS : "cell subject"
  BLUEPRINTS ||--o{ EXAM_VERSIONS : generates
  EXAMS ||--o{ EXAM_VERSIONS : versions
  EXAM_VERSIONS ||--o{ EXAM_VERSION_ITEMS : contains
  EXAM_VERSIONS ||--o{ EXAM_SPECS : has
  EXAM_SPECS ||--o{ EXAM_SPEC_ROWS : rows
  QUESTIONS ||--o{ EXAM_VERSION_ITEMS : "ref draft only"
  BLUEPRINT_CELLS ||--o{ EXAM_VERSION_ITEMS : "from cell"

  EXAM_FRAMES {
    uuid id PK
    string name
    uuid subject_id FK "nullable if multi"
  }
  EXAM_FRAME_SECTIONS {
    uuid id PK
    uuid frame_id FK
    int position
    string title
    string scoring_mode "per_item|tf_pct"
    numeric total_score
    int item_count
    jsonb tf_pct_policy "1..4 pct"
  }
  BLUEPRINT_TEMPLATES {
    uuid id PK
    string code UK "TN_THPT_TOAN_2025"
    uuid default_frame_id FK
    jsonb config
  }
  BLUEPRINTS {
    uuid id PK
    uuid template_id FK "nullable"
    uuid frame_id FK
    string granularity "COARSE|FINE"
    uuid created_by FK
    string status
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
    jsonb extra_filters "L2 tags FINE"
  }
  EXAMS {
    uuid id PK
    string title
    int duration_sec
  }
  EXAM_VERSIONS {
    uuid id PK
    uuid exam_id FK
    uuid blueprint_id FK "nullable picker"
    string status "draft|locked"
    boolean shuffle_items
    boolean shuffle_choices
    timestamptz locked_at
  }
  EXAM_VERSION_ITEMS {
    uuid id PK
    uuid exam_version_id FK
    uuid question_id FK "audit"
    uuid blueprint_cell_id FK "nullable"
    int position
    numeric score_max
    jsonb content_snapshot "required when locked"
  }
  EXAM_SPECS {
    uuid id PK
    uuid exam_version_id FK
    string status "draft|locked"
  }
  EXAM_SPEC_ROWS {
    uuid id PK
    uuid exam_spec_id FK
    int position
    text yccd
    string topic_label
    string cognitive_level
    string item_format
    uuid question_id FK
    numeric score_max
  }
```

---

## 5. ERD D — Delivery + Attempt + Result

```mermaid
erDiagram
  EXAM_VERSIONS ||--o{ EXAM_DELIVERIES : assigned
  CLASSROOMS ||--o{ EXAM_DELIVERIES : "optional class"
  EXAM_DELIVERIES ||--o{ ATTEMPTS : opens
  USERS ||--o{ ATTEMPTS : takes
  EXAM_VERSIONS ||--o{ ATTEMPTS : on
  ATTEMPTS ||--o{ ATTEMPT_ANSWERS : has
  EXAM_VERSION_ITEMS ||--o{ ATTEMPT_ANSWERS : targets
  ATTEMPTS ||--o{ ATTEMPT_SCORES : scored

  EXAM_DELIVERIES {
    uuid id PK
    uuid exam_version_id FK "exactly one locked"
    string share_code UK
    uuid classroom_id FK "nullable"
    string mode "exam|practice"
    timestamptz opens_at
    timestamptz closes_at
  }
  ATTEMPTS {
    uuid id PK
    uuid delivery_id FK
    uuid exam_version_id FK
    uuid user_id FK
    string mode "exam|practice"
    string status "in_progress|submitted|auto_submitted"
    timestamptz started_at
    timestamptz submitted_at
    numeric total_score
  }
  ATTEMPT_ANSWERS {
    uuid id PK
    uuid attempt_id FK
    uuid exam_version_item_id FK
    jsonb payload "choice|tf map|short text"
    boolean is_correct "nullable until grade"
    numeric score
  }
  ATTEMPT_SCORES {
    uuid id PK
    uuid attempt_id FK
    uuid section_id FK "nullable"
    numeric score
    jsonb detail
  }
```

**Invariant:** `exam_deliveries.exam_version_id` trỏ version **locked**; không random version theo thí sinh.

---

## 6. Pipeline trạng thái (logic, không bảng riêng)

| Entity | States |
|--------|--------|
| Question | `draft` → `in_review` → `approved` / `rejected` → `archived` |
| ExamVersion | `draft` → `locked` |
| ExamSpec | `draft` → `locked` (cùng lúc version) |
| Attempt | `in_progress` → `submitted` \| `auto_submitted` |

---

## 7. Index / query nóng (gợi ý)

- Tồn kho / bốc câu: `(subject_id, item_format, cognitive_level, status)` + join `question_topics`.  
- Delivery by `share_code`.  
- Attempt by `(user_id, delivery_id)` unique active.  
- Files by `object_key`.

---

## 8. Cột cố ý chưa làm P0

- `ExamSession` (ca/phòng)  
- `ImportJob` AI (P1 — có thể thêm bảng trống sau)  
- `tolerance` short answer  
- Proctoring events (optional log JSON trên Attempt sau)  
- ESSAY / rubric  

---

## 9. Draw.io

Các sheet ERD đầy đủ / chỉnh tay: xem [`diagrams/README.md`](./diagrams/README.md) (link edit từ MCP draw.io).  
Mermaid trong file này là SoT đọc nhanh trên GitHub; Draw.io dùng khi cần kéo thả / in / họp.
