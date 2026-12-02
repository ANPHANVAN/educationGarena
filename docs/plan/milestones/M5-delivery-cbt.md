# M5 — Delivery, CBT, Result (dọc)

> **Status:** todo · **Blocked by:** M4 có ít nhất 1 ExamVersion locked  
> BA: `13` §3.4 · freeze #16 (1 link = 1 ExamVersion) · `06` §8 còn lại

---

## Mục tiêu

Khép vòng **GV → HS**: cấu hình giao → link → lobby → CBT → nộp → chấm → kết quả → lịch sử. Lớp/kỳ mỏng sau link nếu cần.

| Slice hướng | Demo |
|-------------|------|
| Delivery config + link | Timer, cửa sổ, shuffle flags; URL → đúng một version |
| Lobby + CBT 1 cột | Làm MCQ; autosave mỏng |
| Submit + score | Policy khung; exact short; Đ/S group |
| Kết quả + lịch sử | HS xem điểm; list attempts |
| CBT 2 cột | Khi có stimulus |
| Lớp + kỳ mỏng | Tạo lớp, join, gắn kỳ — không chặn nếu link đã đủ demo |

---

## Done khi

- [ ] HS mở link → làm → điểm khớp đáp án mẫu (kể cả sau xáo)  
- [ ] 1 link ↔ 1 ExamVersion (test)  
- [ ] Lobby + xác nhận nộp  
- [ ] CBT 2 cột với stimulus  
- [ ] Lịch sử attempt  
- [ ] Tiêu chí demo `06` §8 / QUYET-DINH tick được (còn luyện mode: khác biệt mỏng OK)  
- [ ] Chấm: unit tests score strategies  

**Ngoài scope:** báo cáo lớp Excel (P1); tab blur (P1); luyện wizard full (P1); proctoring.

**Ghi chú:** Playwright E2E (stack) bắt đầu hợp lý khi có CBT trong M5 — không trước đó. Slice file chi tiết cắt **sau M1 Approved**.

---

## Pattern dự kiến

- **Strategy** score theo format / frame section  
- **Factory** attempt từ delivery token
