# DESIGN.md — quy ước giao diện `apps/web`

> **Status:** Accepted · 2026-12-18 · áp dụng cho mọi UI trong `apps/web`  
> Token nguồn: [`apps/web/src/app/globals.css`](../../apps/web/src/app/globals.css) · Rule agent: [`.cursor/rules/ui.mdc`](../../.cursor/rules/ui.mdc)  
> Bám BA: [`06-MVP`](../BA/BA%20chốt/06-MVP-uu-tien-va-pham-vi.md) · [`13-Luồng màn hình`](../BA/BA%20chốt/13-Luong-man-hinh-va-chuc-nang.md)

Đọc file này **trước** khi viết hoặc sửa bất kỳ màn hình nào. Agent không tự chọn font, màu, bo góc, bóng đổ; mọi giá trị lấy từ token bên dưới.

---

## 1. Sản phẩm & người dùng

- **Học sinh THPT** luyện thi theo cấu trúc TN THPT / ĐGNL, làm bài CBT trên máy tính lẫn điện thoại.
- **Giáo viên** nhập câu, dựng ma trận, sinh đề, khóa đề, xem điểm lớp.
- Ngữ cảnh: phòng máy trường, laptop cũ, màn hình độ phân giải thấp, điện thoại tầm trung. Ưu tiên **đọc rõ và thao tác chắc** hơn là ấn tượng.

## 2. Ý tưởng nhận diện: "Vở ô ly · mực xanh · bút đỏ"

Lấy từ trải nghiệm học sinh Việt Nam: chữ viết bằng **mực xanh**, thầy cô chấm bằng **bút đỏ**, nháp trên **vở ô ly**.

| Hình ảnh | Áp dụng |
|----------|---------|
| Mực xanh | Màu chính: nút chính, link, câu đang làm, focus |
| Bút đỏ | **Chỉ** dùng khi chấm/đánh giá: điểm số, câu sai, hành động nộp bài/xóa. Không trang trí |
| Vở ô ly | Lưới rất mờ trên nền trắng, **chỉ** ở chế độ Luyện tập |

Không dùng logo, quốc huy, màu nhận diện của Bộ GD&ĐT. Ghi "theo cấu trúc đề TN THPT", không ghi "phần mềm của Bộ" (BA `12`).

## 3. Ba chế độ giao diện

Đặt bằng `data-mode` trên phần tử bao ngoài của layout.

| Chế độ | `data-mode` | Tính chất |
|--------|-------------|-----------|
| **Thi** (CBT) | `exam` | Trung tính, tĩnh. Không animation, không màu trang trí, không ô ly. Mỗi màu chỉ một nghĩa. Bám luồng giao diện thi trên máy tính của Bộ (mục 7) |
| **Luyện tập** | `practice` | Ấm hơn: nền ô ly, phản hồi đúng/sai ngay sau mỗi câu, hiện lời giải |
| **Giáo viên** | `teacher` | Công cụ làm việc: mật độ cao, bảng (TanStack Table), ma trận, căn số phải, `tabular-nums` |

Màn công khai (landing, đăng nhập) dùng mặc định, không cần `data-mode`.

## 4. Màu

Chỉ dùng class sinh từ token (`bg-canvas`, `text-ink`, `border-line`…). **Cấm** class màu thô của Tailwind (`zinc-*`, `slate-*`, `blue-*`, `red-*`…) và hex viết tay trong component.

| Token (Tailwind) | Hex | Dùng cho | Tương phản |
|------------------|-----|----------|------------|
| `canvas` | `#F4F6F8` | Nền trang | — |
| `surface` | `#FFFFFF` | Khối nội dung, đề, form | — |
| `sunken` | `#EAEEF2` | Vùng lõm: thanh công cụ, hàng tiêu đề bảng, stimulus | — |
| `ink` | `#1B2430` | Chữ chính, nội dung câu hỏi | 15.6 : 1 trên surface |
| `ink-muted` | `#4A5563` | Chữ phụ, nhãn field | 7.6 : 1 |
| `ink-subtle` | `#5E6A79` | Metadata, placeholder. **Nhạt nhất được phép cho chữ** | 5.5 : 1 (4.7 trên sunken) |
| `line` | `#DCE1E8` | Viền phân tách, kẻ bảng | trang trí |
| `line-strong` | `#7D8794` | Viền input, ô câu chưa làm | 3.6 : 1 (UI ≥ 3) |
| `primary` | `#1D3F72` | Mực xanh: nút chính, link, câu đang làm | 10.5 : 1 |
| `primary-hover` | `#16325C` | Hover/active của primary | — |
| `primary-subtle` | `#E8EEF7` | Nền đáp án đang chọn, hàng được chọn | primary trên nó 9 : 1 |
| `pen` | `#B3261E` | Bút đỏ: điểm, câu sai, lỗi, nộp bài, xóa | 6.5 : 1 |
| `pen-subtle` | `#FBECEA` | Nền đáp án sai, thông báo lỗi | 5.7 : 1 |
| `correct` | `#256B43` | Đáp án đúng, câu đã làm (bảng câu) | 6.4 : 1 |
| `correct-subtle` | `#E6F2EA` | Nền đáp án đúng | 5.6 : 1 |
| `flag` | `#B7791F` | Ô "đánh dấu xem lại", đồng hồ sắp hết giờ (chỉ nền/viền) | 3.6 : 1 (UI) |
| `flag-text` | `#8A5A12` | Chữ đi kèm trạng thái flag | 5.9 : 1 |
| `flag-subtle` | `#FBF1DF` | Nền cảnh báo nhẹ | 5.3 : 1 |
| `grid` | `#E3E8EF` | Đường ô ly (practice) | trang trí |

Quy tắc:

- Mỗi màn hình có **một** hành động chính màu `primary`. Hành động phụ: viền `line-strong`, chữ `ink`.
- `pen` không bao giờ là màu trang trí hay màu thương hiệu.
- Đúng/sai/đánh dấu **luôn kèm hình dạng hoặc chữ** (icon, viền, nhãn), không dựa riêng vào màu.
- **Chỉ có giao diện sáng** trong MVP. Chế độ tối để P2; không thêm `prefers-color-scheme: dark`.

## 5. Chữ

| Token | Font | Dùng cho |
|-------|------|----------|
| `font-sans` | **Be Vietnam Pro** (400, 500, 600, 700) | Toàn bộ giao diện |
| `font-serif` | **Noto Serif** | Nội dung đọc dài: stimulus, đoạn đọc hiểu, lời giải dài (tùy chọn) |
| `font-mono` | **JetBrains Mono** | Mã chủ đề, mã đề, số báo danh |
| KaTeX | font riêng của KaTeX | Công thức toán; không ghi đè |

Font load qua `next/font/google` với `subsets: ['latin', 'vietnamese']`. **Bắt buộc** có `vietnamese`; thiếu là chữ "ơ, ư, ạ" lấy từ font khác.

Không dùng: Inter, Geist, Roboto, Poppins, DM Sans, Lato (ba font cuối không có bộ tiếng Việt trên Google Fonts).

Thang chữ (Tailwind mặc định, riêng `text-xs` đã nâng lên 13px):

| Class | Cỡ / dòng | Weight | Dùng cho |
|-------|-----------|--------|----------|
| `text-3xl` | 30 / 1.25 | 700 | Tiêu đề trang (mỗi trang một) |
| `text-2xl` | 24 / 1.3 | 700 | Tiêu đề khối lớn, điểm số kết quả |
| `text-xl` | 20 / 1.35 | 600 | Tiêu đề khối, modal |
| `text-lg` | 18 / 1.6 | 400–500 | Nội dung câu hỏi trong chế độ thi |
| `text-base` | 16 / 1.6 | 400 | Chữ thân, phương án trả lời |
| `text-sm` | 14 / 1.5 | 500 | Nút, nhãn field, ô bảng (teacher) |
| `text-xs` | 13 / 1.45 | 500 | Metadata, chú thích. **Nhỏ nhất được phép** |

- Line-height thân ≥ 1.5 vì dấu chồng tiếng Việt (ễ, Ặ, ổ) cần khoảng trống. Tiêu đề ≥ 1.25; kiểm tra bằng chữ hoa có dấu chồng.
- Viết hoa chữ đầu câu cho tiêu đề, nút, nhãn ("Nộp bài", không "Nộp Bài"). Ngoại lệ duy nhất: nút **NỘP BÀI THI** trong chế độ thi (bám giao diện Bộ).
- Không dùng nhãn nhỏ viết hoa giãn chữ (eyebrow) trên tiêu đề.
- Đồng hồ, điểm, số câu, số liệu bảng: `tabular-nums`.

## 6. Khoảng cách, bo góc, độ nổi

- Khoảng cách theo thang Tailwind 4px: dùng `1 2 3 4 6 8 12 16` (4–64px). Không dùng giá trị lẻ kiểu `p-[13px]`.
- Bo góc: `rounded-md` (6px) cho nút, input, ô bảng câu; `rounded-lg` (8px) cho khối nội dung. Không `rounded-xl/2xl/full` (trừ avatar).
- Độ nổi: phân tách bằng **viền `line` + nền** (`surface` trên `canvas`). Không bóng đổ, trừ lớp nổi thật (menu, popover, dialog): `shadow-overlay`.
- Vùng bấm ≥ 44×44px trên mobile (nút, ô bảng câu, phương án A–D toàn dòng bấm được).
- Bề rộng nội dung đọc: tối đa `max-w-3xl` cho đề; teacher dùng toàn chiều rộng.

## 7. Màn làm bài (CBT) — bám giao diện thi của Bộ

Nguồn: hướng dẫn thi trắc nghiệm trên máy tính (Bộ GD&ĐT công bố 09/2025, dự kiến áp dụng TN THPT 2027).

Bố cục desktop: **thanh trên** (thông tin thí sinh · đồng hồ đếm ngược · nút NỘP BÀI THI) · **vùng câu hỏi** · **bảng danh sách câu**. Có stimulus thì vùng câu hỏi chia 2 cột (stimulus trái `sunken`, câu phải). Mobile: bảng câu thu vào ngăn kéo dưới.

Trạng thái ô trong bảng câu:

| Trạng thái | Hiển thị |
|------------|----------|
| Chưa làm | Nền `surface`, viền `line-strong`, số `ink` |
| Đang làm | Viền 2px `primary`, nền `primary-subtle` |
| Đã làm | Nền `correct`, số trắng |
| Đánh dấu xem lại | Thêm góc/cờ `flag` (giữ nguyên trạng thái làm/chưa làm) |

Hành vi:

- Bấm trực tiếp vào phương án; đổi được đến khi hết giờ. Chuyển câu bằng nút Trước/Sau hoặc ô số.
- Bàn phím: `A–D` chọn phương án, `←/→` chuyển câu, `F` đánh dấu.
- Đồng hồ còn ≤ 5 phút: chuyển `flag-text` + nhãn "Sắp hết giờ". Không nhấp nháy.
- Nộp bài: dialog xác nhận nêu số câu chưa làm. Sau nộp: hiện điểm (`pen`) và cho xem lại đúng/sai.
- Chế độ thi **không** hiện đúng/sai trước khi nộp.

## 8. Chuyển động

- `exam`: không animation, không transition (đã tắt trong `globals.css`).
- Nơi khác: chỉ transition màu/viền ≤ 150ms cho hover/focus. Không fade-up khi cuộn, không `hover:scale`, không đếm số chạy.
- Luôn tôn trọng `prefers-reduced-motion` (đã xử lý global).

## 9. Truy cập (mức sàn, WCAG 2.2 AA)

- Tương phản chữ ≥ 4.5:1, thành phần UI ≥ 3:1. Màu mới phải đo trước khi thêm token.
- `:focus-visible` toàn cục: viền 2px `primary`, offset 2px. Không xóa outline.
- Mọi thao tác làm bài được bằng bàn phím; nhóm phương án dùng `role="radiogroup"` hoặc `<input type="radio">`.
- `lang="vi"` trên `<html>`. Nội dung tiếng Anh (môn Ngoại ngữ) bọc `lang="en"`.
- Thử ở 375px: không cuộn ngang, menu ẩn phải có nút mở.

## 10. Thành phần

- Nền tảng: **shadcn/ui** (Radix) cho dialog, dropdown, popover, tabs… vì có sẵn accessibility. **Bắt buộc** đổi style sang token của file này; style mặc định shadcn (`rounded-xl border shadow-sm`, xám zinc) bị coi là lỗi.
- Icon: **Lucide** (`lucide-react`), cỡ bằng chữ, dùng tiết kiệm. Không emoji làm icon, không SVG tự vẽ bằng AI, không icon "sparkle = AI".
- Mỗi kiểu thành phần định nghĩa **một lần** (component hoặc `cva`) rồi tái dùng; không gõ lại chuỗi class cho từng nút.

## 11. Danh sách cấm

- Gradient (nền, chữ, nút); glassmorphism; nền lưới chấm / blob / aurora.
- Tím/indigo làm màu chính; nền kem `#faf8f4`.
- Chữ xám nhạt (`ink-subtle` là giới hạn); body bằng `zinc-400/500`.
- Pill/eyebrow trên tiêu đề; hero căn giữa kiểu template; lưới 3 card icon giống nhau.
- Card bo lớn + bóng mờ cho mọi thứ; viền màu một cạnh.
- Cặp nút "Bắt đầu / Tìm hiểu thêm" chung chung. Nhãn nút phải nói đúng hành động: "Tạo ma trận", "Sinh đề", "Khóa đề", "Vào thi".
- Văn án sáo rỗng ("nâng tầm", "trải nghiệm liền mạch", "mở khóa tiềm năng"), dấu gạch dài (—) trong chữ giao diện.
- Animation trang trí; số đếm chạy; hiệu ứng phóng to khi hover.

## 12. Tự kiểm trước khi xong một màn

1. Có class màu thô Tailwind hoặc hex viết tay? → đổi sang token.
2. Có chữ nhỏ hơn 13px hoặc nhạt hơn `ink-subtle`?
3. Mỗi màn có đúng một hành động chính?
4. Đúng/sai/đánh dấu có kèm hình dạng/chữ, không chỉ màu?
5. Dùng Tab đi hết màn được không, focus có thấy không?
6. 375px có cuộn ngang không?
7. Chữ hoa có dấu chồng ("ĐỀ THI THỬ TỐT NGHIỆP") có bị cắt không?
8. Chạm vào mục nào trong danh sách cấm (mục 11) không?
