# M3 — Bank (dọc)

> **Status:** doing · slice đã cắt 2026-12-22 (M1 Approved · M2 done)  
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
- [x] LaTeX render (KaTeX) trên stem/đáp án  
- [ ] Ownership field; nộp system → review stub  
- [ ] Tồn kho đọc được phục vụ M4  
- [ ] Ít nhất 1 stimulus demo  
- [ ] Unit test normalize/chấm helper nếu đã đặt ở bank domain  
- [ ] Audit khi đổi ownership nhạy (nếu rule yêu cầu)  

**Ngoài scope:** AI PDF import (P1); audio.

---

## Slices

| Slice | Việc | Status |
|-------|------|--------|
| [M3.1](../slices/M3.1-bank-core-mcq.md) | Bank nền: aggregate `Question` + Factory + MCQ dọc (list/form/xem/sửa) + KaTeX + phạm vi đọc/sửa | done |
| [M3.2](../slices/M3.2-true-false-group.md) | Đ/S 4 ý, level trên câu | todo |
| [M3.3](../slices/M3.3-short-answer.md) | Trả lời ngắn: accepted answers + alias + normalize (shared, có test) | todo |
| [M3.4](../slices/M3.4-lifecycle-review-queue.md) | Vòng đời câu + nộp system → hàng đợi duyệt + audit + cảnh báo trùng stem | todo |
| [M3.5](../slices/M3.5-files-minio.md) | Files: `S3StorageAdapter` (MinIO) + upload ảnh + gắn ảnh vào câu | todo |
| [M3.6](../slices/M3.6-stimulus-bundle.md) | Stimulus dùng chung + gắn câu + seed 1 stimulus demo | todo |
| [M3.7](../slices/M3.7-inventory-seed.md) | Tồn kho topic × mức × format + `InventoryReader` cho M4 + seed bank demo | todo |

Thứ tự: M3.1 đặt nền (aggregate, port, Factory, KaTeX, phạm vi đọc) cho mọi slice sau. M3.2 và M3.3 chỉ thêm builder vào Factory. M3.4 cần đủ 3 format để duyệt có ý nghĩa và mở trạng thái `approved` (thi chính thức chỉ bốc `approved`). M3.5 chỉ phụ thuộc M3.1, làm song song được nếu có người. M3.6 cần M3.5 cho ảnh. M3.7 cuối vì cần `approved` + stimulus và để mở khóa M4.  
Mỗi slice = một PR, một prompt agent: trỏ file slice + `engineering-bar.md`. Quyết định trong từng slice đã chốt 2026-12-22 (mục **"Quyết định đã chốt"**).

| Done khi (milestone) | Slice |
|----------------------|-------|
| 3 format tạo/sửa/list với `subject_id` | M3.1–M3.3 |
| LaTeX render KaTeX | M3.1 |
| Ownership; nộp system → review | M3.1 (personal/center), M3.4 |
| Tồn kho cho M4 | M3.7 |
| ≥1 stimulus demo | M3.6 |
| Unit test normalize | M3.3 |
| Audit đổi ownership | M3.4 |

---

## Pattern dự kiến (phải báo khi implement)

- **Factory** tạo question theo format  
- **Strategy** (sau) chấm — có thể thuộc Result/M5; bank chỉ persist  
- **Specification** inventory filters (nếu phức tạp)
