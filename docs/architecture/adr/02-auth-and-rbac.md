# ADR-02 — Auth hướng + bảng Role / Permission

- **Status:** Accepted  
- **Date:** 2026-11-24  
- **Context:** Auth cơ bản email/password P0; API và menu phải gắn permission. Chi tiết multi-role UI: [ADR-04](./04-multi-role-permission-ui.md).

## Decision

1. **Auth:** credential local (email + password) MVP; session cookie **hoặc** JWT access (+ refresh tùy stack bước 2) — **đã chọn trong [`../stack.md`](../stack.md):** cookie httpOnly + session **Redis**; thêm Google OAuth + magic link reset mật khẩu qua mail. Không đổi model quyền.
2. **Authorization model:**
   - `users` ↔ `roles` **N–N** (`user_roles`)
   - `roles` ↔ `permissions` **N–N** (`role_permissions`)
   - Optional: `user_permissions` ghi đè / cấp thêm (CenterAdmin gán tay)
3. **Mọi API nhạy cảm** kiểm tra **permission code** (vd. `exam.create`, `question.review`, `bank.write`), không kiểm tra tên role cứng trong business logic.
4. Seed role: `student`, `teacher`, `center_admin`, `content_admin` — chỉ là gói permission mặc định.

## Consequences

- (+) Gán nhiều role / đổi quyền không đổi code UI.  
- (+) HS được `exam.create` dùng cùng engine GV.  
- (−) Cần bảng seed permission + checklist gắn menu (`13`).  
- (−) OAuth/mail/reset: chi tiết triển khai theo `stack.md` (Google + Gmail SMTP MVP); model quyền vẫn bảng N–N.

## Alternatives rejected

| Phương án | Lý do bỏ |
|-----------|----------|
| Chỉ `user.role` enum 1 giá trị | Mâu thuẫn QUYẾT-ĐỊNH multi-role |
| Casbin/OPA full P0 | Overkill team 2; bảng N–N đủ |
| Authorization chỉ ở FE | Không an toàn |
