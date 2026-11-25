# ADR-04 — Multi-role RBAC: permission quyết định UI/API

- **Status:** Accepted  
- **Date:** 2026-11-24  
- **Context:** QUYẾT-ĐỊNH #4–5, checklist #13–15: một user nhiều role; tạo đề theo permission; CenterAdmin không phải gộp entity Teacher; MVP không màn `/app/org/…`.

## Decision

1. **UI / route:** một bộ màn tạo đề (`/app/exams/new…` và pipeline liên quan). Ai có `exam.create` (hoặc tương đương) vào cùng flow — Teacher, Student, hoặc role khác được gán.
2. **Menu:** render theo tập permission của user (union mọi role + user_permissions), không theo `switch(primaryRole)`.
3. **CenterAdmin:** quản user/gói qua **gán role/permission** (và API admin tối thiểu nếu cần). Không nhánh org UI riêng ở P0.
4. **Ownership** câu/đề (`personal` / `center` / `system` / …) độc lập với role — filter visibility theo ownership + org + permission.

## Consequences

- (+) Không nhân đôi màn theo persona.  
- (+) Demo “HS cũng tạo đề” chỉ cần seed permission.  
- (−) Cần ma trận permission × màn trong implement (`13`).  
- (−) Org management UI đầy đủ = sau MVP.

## Alternatives rejected

| Phương án | Lý do bỏ |
|-----------|----------|
| Route `/teacher/…` vs `/student/…` song song | Duplicate engine/UI |
| CenterAdmin “là Teacher” bằng entity gộp | Sai model; chỉ là gán quyền |
| Hard-code menu theo role name | Phá multi-role |
