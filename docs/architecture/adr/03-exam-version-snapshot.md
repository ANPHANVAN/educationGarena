# ADR-03 — Snapshot khi khóa ExamVersion

- **Status:** Accepted  
- **Date:** 2026-11-24  
- **Context:** BA `05`/`09`: sửa bank không được đổi đề đã thi; đặc tả → validate → LOCK bắt buộc; đã có Attempt thì không sửa đáp án trên version đó.  
- **Xem thêm:** [ADR-06](./06-schema-v2.md) — copy cả thang điểm sang `exam_version_sections`; thứ tự xáo nằm trên từng attempt, không phải một thứ tự chung của version.

## Decision

1. `exam_versions.status`: `draft` | `locked` (có thể alias `published` = locked đã giao).
2. Khi **LOCK** (sau validate khớp BlueprintCell / picker rules):
   - Copy **nội dung chấm được** của mỗi câu vào `exam_version_items.content_snapshot` (JSON): stem, items/choices, keys, stimulus refs đã resolve, format, level, …
   - Khóa luôn `exam_specs` / rows tương ứng (snapshot hoặc freeze field).
3. Attempt / Grade **chỉ đọc snapshot** trên version, không join live `questions` để chấm.
4. Sửa bank sau lock → không ảnh hưởng version cũ. Cần sửa đề đã có attempt → **tạo ExamVersion mới**.
5. Một Delivery / share link trỏ **đúng một** `exam_version_id` (locked).

## Snapshot tối thiểu (JSON)

```text
subject_id, item_format, cognitive_level,
stem, stimulus_bundle?,
items[]: { stem?, correct / choices / accepted_answers },
score_max, yccd_text?
```

Đ/S: 1 dòng item group + đúng 4 ý trong snapshot.

## Consequences

- (+) Công bằng lớp; audit điểm.  
- (+) Bank có thể sửa/cải thiện liên tục.  
- (−) Trùng dữ liệu; cần versioning rõ khi clone đề.  
- (−) Không “sửa đáp án live” trên đề đang chạy — đúng BA.

## Alternatives rejected

| Phương án | Lý do bỏ |
|-----------|----------|
| Chỉ lưu `question_id`, chấm từ bank live | Đề đổi giữa chừng |
| Event sourcing full | Phức tạp P0 |
| Copy sang bảng `frozen_questions` tách | JSON trên item đủ MVP; tách sau nếu query cần |
