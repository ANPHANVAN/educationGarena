# M3 — Bank (dọc)

> **Status:** done · 2026-12-22 (7/7 slice · M1 Approved · M2 done)  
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

- [x] 3 format tạo/sửa/list trên UI với `subject_id`  
- [x] LaTeX render (KaTeX) trên stem/đáp án  
- [x] Ownership field; nộp system → review stub  
- [x] Tồn kho đọc được phục vụ M4  
- [x] Ít nhất 1 stimulus demo  
- [x] Unit test normalize/chấm helper nếu đã đặt ở bank domain  
- [x] Audit khi đổi ownership nhạy (nếu rule yêu cầu)  

**Ngoài scope:** AI PDF import (P1); audio.

---

## Slices

| Slice | Việc | Status |
|-------|------|--------|
| [M3.1](../slices/M3.1-bank-core-mcq.md) | Bank nền: aggregate `Question` + Factory + MCQ dọc (list/form/xem/sửa) + KaTeX + phạm vi đọc/sửa | done |
| [M3.2](../slices/M3.2-true-false-group.md) | Đ/S 4 ý, level trên câu | done |
| [M3.3](../slices/M3.3-short-answer.md) | Trả lời ngắn: accepted answers + alias + normalize (shared, có test) | done |
| [M3.4](../slices/M3.4-lifecycle-review-queue.md) | Vòng đời câu + nộp system → hàng đợi duyệt + audit + cảnh báo trùng stem | done |
| [M3.5](../slices/M3.5-files-minio.md) | Files: `S3StorageAdapter` (MinIO) + upload ảnh + gắn ảnh vào câu | done |
| [M3.6](../slices/M3.6-stimulus-bundle.md) | Stimulus dùng chung + gắn câu + seed 1 stimulus demo | done |
| [M3.7](../slices/M3.7-inventory-seed.md) | Tồn kho topic × mức × format + `InventoryReader` cho M4 + seed bank demo | done |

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

## Pattern đã dùng (2026-12-22)

- **Factory** (`QuestionFactory` + builder từng format) · M3.1–M3.3
- **State machine dạng bảng** (`question-lifecycle.ts`, hàm thuần) · M3.4
- **Adapter** (`S3StorageAdapter` cho `StoragePort`; Prisma adapter cho mọi port bank) · M3.5–M3.7
- **Specification** dạng dữ liệu: `QuestionScope` (mảng clause) chạy in-memory (`isInScope`) và dịch ra Prisma `where` (`toScopeWhere`), dùng chung cho list câu, cảnh báo trùng, hàng đợi duyệt và tồn kho · M3.1, gom lại ở M3.7
