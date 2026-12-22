# Kiến trúc Web

Next.js 16 App Router (`cacheComponents` bật). API Next bản này khác dữ liệu huấn luyện: đọc `apps/web/node_modules/next/dist/docs/` trước khi dùng API Next chưa chắc. Giao diện xem `.agents/rules/ui.md`.

## Thư mục

```text
src/app/<route>/page.tsx      # route: mỏng, ghép component của feature
src/features/<context>/       # theo module API: auth, taxonomy, bank, exam, delivery, result...
  api.ts                      # hàm gọi endpoint của context (listSubjects, lockExamVersion)
  components/  hooks/
src/components/ui/            # shadcn đã đổi sang token, không chứa nghiệp vụ
src/lib/                      # api client, tiện ích không thuộc feature
```

- `page.tsx`/`layout.tsx` không chứa logic fetch, map dữ liệu hay JSX dài; giao cho `features/`.
- Feature A không import `components/` nội bộ của feature B; thứ dùng chung chuyển lên `components/` hoặc `lib/`.
- Import qua `@/...`, không `../../`. Không import gì từ `apps/api`.

## Gọi API

- Mọi request đi qua `@/lib/api` (base `/api/v1`, `credentials: 'include'`). Component không gọi `fetch` trực tiếp, không ghép URL tay.
- Mỗi endpoint có một hàm có tên trong `features/<context>/api.ts`; component gọi `listSubjects()`, không gọi `apiFetch('/taxonomy/subjects')`.
- Lỗi API mang `code` từ `ERROR_CODES`; UI rẽ nhánh theo `code`, không theo chuỗi message.
- `NEXT_PUBLIC_*` chỉ đọc ở `lib/`, không rải `process.env` trong component.

## Kiểu và validate

- Kiểu request/response, status, permission, format lấy từ `@educational-arena/shared`. Không khai báo lại `SessionUser`, `Subject`... trong page.
- Form dùng react-hook-form + `zodResolver` với schema của `shared`; không validate tay song song.

## Server và client component

- Mặc định server component. Chỉ `'use client'` ở lá cần state, event, hook trình duyệt; không đặt cả page thành client chỉ vì một nút.
- Không `useEffect` + `useState` để tải dữ liệu ban đầu khi làm được ở server hoặc bằng hàm trong `features/<context>/api.ts`.

## Quyền và chế độ

- Ẩn/hiện menu, nút, route theo `permissions` từ `/auth/me` với `PERMISSIONS.*`; không so `roles`, không tách route `/teacher` vs `/student`.
- Ẩn trên UI không thay cho kiểm tra quyền ở API.
- Màn CBT/làm bài: không lộ đáp án hay đúng/sai trong payload hoặc state trước khi nộp.

## Phiên đăng nhập

- Server Component đọc user qua `features/auth/session.ts` (`requireCurrentUser`, `findCurrentUser`); gọi bên trong `<Suspense>` vì đọc cookie (Cache Components).
- Server gọi API qua `@/lib/server-api` (chuyển tiếp cookie), client gọi qua `@/lib/api`.
