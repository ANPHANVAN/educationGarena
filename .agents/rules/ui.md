# UI apps/web

Nguồn sự thật: `docs/design/DESIGN.md`. Đọc file đó trước khi tạo hoặc sửa màn hình. Token nằm ở `apps/web/src/app/globals.css`.

## Bắt buộc

- Màu chỉ qua token: `canvas surface sunken ink ink-muted ink-subtle line line-strong primary(-hover/-subtle) pen(-subtle) correct(-subtle) flag flag-text flag-subtle grid`. Bảng màu mặc định Tailwind đã bị gỡ; `zinc-*`, `blue-*`, `red-*`, hex viết tay đều sai.
- Font: `font-sans` (Be Vietnam Pro), `font-serif` (Noto Serif, chỉ nội dung đọc dài), `font-mono` (mã). Font mới phải có subset `vietnamese`. Không Inter/Geist/Roboto/Poppins.
- Chữ nhỏ nhất `text-xs` (13px), nhạt nhất `text-ink-subtle`. Body `text-base`.
- Bo góc: `rounded-md` cho control, `rounded-lg` cho khối. Không bóng đổ trừ `shadow-overlay` cho menu/popover/dialog.
- Vùng bấm ≥ 44px (`min-h-11`). Số liệu, đồng hồ, điểm: `tabular-nums`.
- Mỗi màn một hành động chính `bg-primary`. `pen` (đỏ) chỉ cho điểm, sai, lỗi, nộp bài, xóa.
- Đúng/sai/đánh dấu luôn kèm icon hoặc chữ, không chỉ màu.
- Layout chọn chế độ bằng `data-mode="exam" | "practice" | "teacher"`. `exam` không animation, không đúng/sai trước khi nộp. Ô ly `bg-o-ly` chỉ trong `practice`.
- Màn CBT theo mục 7 DESIGN.md (thanh trên, bảng câu 4 trạng thái, phím A–D / ←→ / F, dialog xác nhận nộp).
- shadcn/ui được dùng nhưng phải đổi style sang token; style mặc định shadcn là lỗi. Icon: `lucide-react`.
- Nhãn nút là hành động cụ thể bằng tiếng Việt, viết hoa chữ đầu ("Sinh đề", "Khóa đề").

## Chống giao diện "AI"

Áp dụng Layer 1 của `.agents/skills/no-ai-slop/SKILL.md` (catalog đầy đủ: `TELLS.md` cùng thư mục). **Bỏ qua Layer 2 "Editorial Bold"** của skill đó; hướng thiết kế của dự án là DESIGN.md.

Trước khi báo xong một màn: chạy checklist mục 12 DESIGN.md và self-check của skill.
