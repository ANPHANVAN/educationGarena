# M3 — Bank (dọc)

> **Status:** todo · **Blocked by:** M1 Approved · khuyến nghị sau M2  
> BA: `05`, `13` §3.2 · freeze ownership/review

---

## Mục tiêu

CRUD câu hỏi đa format + stimulus + tồn kho — mỗi slice **UI + application + repository**, bám schema v2.

| Slice hướng | Demo |
|-------------|------|
| MCQ | List + form + lưu + xem |
| Đ/S (4 ý) | Form + rule level trên câu |
| Short exact | accepted_answers + normalize |
| Stimulus + files | Gắn bundle; StoragePort |
| Inventory | Đọc đủ/thiếu topic×format×level |
| Review queue mỏng | ownership system → queue |

---

## Done khi

- [ ] 3 format tạo/sửa/list trên UI với `subject_id`  
- [ ] LaTeX render (KaTeX) trên stem/đáp án  
- [ ] Ownership field; nộp system → review stub  
- [ ] Tồn kho đọc được phục vụ M4  
- [ ] Ít nhất 1 stimulus demo  
- [ ] Unit test normalize/chấm helper nếu đã đặt ở bank domain  
- [ ] Audit khi đổi ownership nhạy (nếu rule yêu cầu)  

**Ngoài scope:** AI PDF import (P1); audio.

**Ghi chú:** Slice file chi tiết cắt **sau M1 Approved** (khi schema v2 đủ để chia PR nhỏ).

---

## Pattern dự kiến (phải báo khi implement)

- **Factory** tạo question theo format  
- **Strategy** (sau) chấm — có thể thuộc Result/M5; bank chỉ persist  
- **Specification** inventory filters (nếu phức tạp)
