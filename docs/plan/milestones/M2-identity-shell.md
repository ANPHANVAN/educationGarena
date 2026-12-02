# M2 — Identity shell (dọc UI + API)

> **Status:** todo · **Blocked by:** M0 Done · M1 Schema Approved  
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

**Ngoài scope M2:** inbox; org admin UI; OTP số; Clerk/Auth0.

---

## Done khi

- [ ] Register + login + logout E2E tay trên UI (email/password)  
- [ ] Google OAuth: login thành công → session cookie + user/role đúng seed/default  
- [ ] Magic link quên mật khẩu: gửi mail (Mailpit dev) → đặt lại MK → login được  
- [ ] Legal pages reachable từ landing/register  
- [ ] Home menu ẩn/hiện đúng permission codes  
- [ ] Guard API từ chối thiếu permission (test)  
- [ ] Đổi role/permission (seed/admin path) có **audit**  
- [ ] Không regress Clock/Settings/Logger conventions  

---

## Slices gợi ý

1. Auth email/password harden + Legal  
2. Google OAuth + session map  
3. Magic link reset password (`MailPort`)  
4. Home hub + profile  
5. Permission menu + API guard coverage  

(Pattern disclose nếu dùng Strategy cho OAuth provider.)
