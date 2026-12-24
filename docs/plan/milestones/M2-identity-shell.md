# M2 — Identity shell (dọc UI + API)

> **Status:** done · 2026-12-22 (M0 done · M1 Approved)  
> BA: `12` Legal · `13` §3.1 · ADR-02/04 · freeze #13–15 · Stack: Google OAuth + magic link

---

## Mục tiêu

Trên schema v2: hoàn thiện vòng tài khoản + shell app **đủ dùng lâu dài**, cắt dọc — gồm credential local **và** các kênh auth đã chốt stack.

| Lát | FE | BE |
|-----|----|----|
| Register / Login / Logout / Me | forms + cookie | Identity service + ports |
| Google OAuth | nút Login with Google | Passport/arctic → map profile → `users` + role mặc định + session Redis |
| Magic link (quên MK) | form email + trang confirm | token Redis TTL + `MailPort` |
| Legal | `/terms` `/privacy` | static hoặc CMS-lite |
| Home hub | menu theo permissions | `/auth/me` permissions |
| Profile mỏng | xem/sửa display name | User repo |
| RBAC runtime | ẩn menu | PermissionGuard trên API |
| Admin phân quyền (M2.5) | Hub Master data, DS User / Role / Quyền, gán Role cho user, gán Permission cho Role | API đọc `/admin/*` + `role_permissions` grant/revoke + audit |

**Ngoài scope M2:** inbox; org admin UI; OTP số; Clerk/Auth0; CRUD danh mục nội dung (Môn, Topic, Mức, Dạng…).

---

## Done khi

- [x] Register + login + logout E2E tay trên UI (email/password)  
- [x] Google OAuth: login thành công → session cookie + user/role đúng seed/default (kiểm bằng provider mock + profile seed; E2E với Google thật chờ credential)  
- [x] Magic link quên mật khẩu: gửi mail (Mailpit dev) → đặt lại MK → login được  
- [x] Mail production gửi được qua Gmail SMTP (App Password, có AUTH + TLS) theo `stack.md` (M2.3b; E2E với Gmail thật chờ credential)  
- [x] Legal pages reachable từ landing/register  
- [x] Home menu ẩn/hiện đúng permission codes  
- [x] Guard API từ chối thiếu permission (test)  
- [x] Đổi role/permission (seed/admin path) có **audit**  
- [x] Admin có UI xem user / role / quyền và phân quyền (Hub Master data, BA `13` §2.2) — M2.5  
- [x] Không regress Clock/Settings/Logger conventions  

---

## Slices

| Slice | Việc | Status |
|-------|------|--------|
| [M2.1](../slices/M2.1-auth-email-legal.md) | Register / login / logout / me harden + Legal + consent | done |
| [M2.2](../slices/M2.2-home-profile-rbac.md) | Home hub theo permission + Profile + guard coverage + audit đổi quyền | done |
| [M2.3](../slices/M2.3-magic-link-reset.md) | Magic link quên mật khẩu (Redis token + SMTP Mailpit adapter) | done |
| [M2.3b](../slices/M2.3b-smtp-auth-prod.md) | SMTP AUTH cho production (Gmail App Password) — bù thiếu sót của M2.3 | done |
| [M2.4](../slices/M2.4-google-oauth.md) | Google OAuth (Strategy provider) + map `user_identities` | done |
| [M2.5](../slices/M2.5-admin-access-master-data.md) | Hub Master data + màn DS User / Role / Quyền, gán Role cho user, gán Permission cho Role — bù UI admin còn thiếu sau M2.2 | done |

Thứ tự: M2.1 là nền session/`/me` cho mọi slice sau. M2.1 mở đầu bằng commit trả nợ kiến trúc: `AuthService` bỏ `PrismaService`, đi qua port `UserAuthRepository` (xem "Bước 0" trong slice) trước khi thêm register. Google OAuth để cuối vì cần credential ngoài và rủi ro cao nhất.  
Mỗi slice = một PR, một prompt agent: trỏ file slice + `engineering-bar.md`.
