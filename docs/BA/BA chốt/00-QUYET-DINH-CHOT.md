# BA chốt — quyết định freeze

> **Status: FROZEN** · 2026-11-24 · Phiên bản **1.0-freeze**  
> Người chốt: Phan (founder) · Nguồn: họp bước 0 trên bộ `BA Demo`  
> Mọi đổi sau ngày này = bump version (1.1…) + thêm dòng vào § Changelog bên dưới.

**Source of truth nghiệp vụ MVP:** thư mục `docs/BA/BA chốt/`.  
`docs/BA/BA Demo/` giữ research / lịch sử; không dùng làm căn cứ design/code sau freeze.

---

## 1. Kết quả 8 câu hỏi chốt (2026-11-24)

| # | Chủ đề | Quyết định |
|---|--------|------------|
| 1 | P0 / P1 / out-of-scope (`06`) | **Ổn.** Bổ sung **P1:** AI parse PDF / docs import đề bằng **API key của user** (không burn LLM phía team). |
| 2 | Đặc tả → Validate → Khóa (`09`) | **Đúng** — giữ nguyên. |
| 3 | Taxonomy Toán seed (`10`) | **Triển khai theo bản hiện tại.** Taxonomy động; sai thì sửa sau, không block freeze / design. |
| 4 | HS / role tạo đề (`04`, `13`) | **Có RBAC.** Ban đầu các role được cấp quyền tạo đề đều dùng **cùng engine / cùng màn như GV** (không nhân đôi UI theo role). |
| 5 | CenterAdmin “gộp” Teacher | **Không phải gộp entity.** Chỉ là **phân quyền tài khoản**: 1 user có **nhiều role**; gán permission trên user. Không cần màn `/app/org/…` lúc MVP. |
| 6 | Một link = một ExamVersion | **Đúng** — cả lớp cùng đề đã khóa; muốn nhiều mã → sinh thêm ExamVersion có chủ đích. |
| 7 | Văn / Tin / CN / audio / paywall UI | **Không P0.** Paywall: thiết kế entitlement sớm, UI + thu tiền sau. |
| 8 | Checklist miss UI (`13` §7) | **Chấp nhận** bộ hiện có **và bổ sung** các dòng ở §3 bên dưới (RBAC, P1 AI import…). |

---

## 2. Phạm vi MVP (P0) — tóm tắt

Làm (engine đa môn + Toán seed sâu):

1. Auth + profile; ToS / Privacy / disclaimer (`12`).  
2. Taxonomy + CRUD câu 3 format + LaTeX + ownership + stimulus; tồn kho; review queue (system).  
3. Template kỳ → khung (+ chọn phần) → ma trận COARSE/FINE (đơn môn / trộn môn) → sinh / shortage → đặc tả → validate → khóa → kho đề.  
4. Picker chọn tay (cùng pipeline khóa).  
5. Cấu hình giao → link và/hoặc kỳ; lớp + mời/join.  
6. Lobby → CBT (1–2 cột) → nộp → kết quả → lịch sử.  
7. RBAC: role + permission; user nhiều role; quyền `exam.create` (và tương đương) dùng chung UI tạo đề.

**Cố ý không làm ở P0**

- Ngữ văn / Tin / Công nghệ (pipeline riêng), audio nghe  
- Proctoring ML, LMS / khóa học / bảng tin, ExamSession ca/phòng UI  
- Màn CenterAdmin / org tách `/app/org/…`  
- Thu tiền UI / QR share (entitlement schema được thiết kế sớm)  
- AI parse PDF (→ **P1**, API key user)

**Definition of demo xong** (từ `06` §8, đã ACK)

- [ ] GV tạo ma trận 2 chủ đề × 3 mức (một môn) → sinh ~15 câu  
- [ ] Sinh 1 đề full TN Toán từ template  
- [ ] Sinh 1 đề trộn ≥2 môn  
- [ ] Xáo câu (theo khối stimulus) + xáo A–D; HS làm → điểm khớp  
- [ ] Ít nhất 1 khác biệt mode luyện vs thi (có thể mỏng)

---

## 3. Bổ sung checklist implement (gắn `13` §7)

Ngoài 12 dòng gốc trong `13` §7, **bắt buộc nhớ**:

| # | Việc | Ghi chú |
|---|------|---------|
| 13 | **RBAC multi-role** | User ↔ Role N–N; permission quyết định menu / API, không fork route theo role |
| 14 | **Tạo đề theo permission** | Ai có quyền tạo đề → cùng `/app/exams/new…` như GV (kể cả HS nếu được cấp) |
| 15 | **CenterAdmin = permission** | Quản user/gói qua gán role; không màn org riêng MVP |
| 16 | **Một link ↔ một ExamVersion** | Không random đề theo từng thí sinh trong cùng đợt |
| 17 | *(P1)* **Import AI PDF/docs** | User tự gắn API key; team không trả LLM; kèm import text template |

---

## 4. Còn mở (không block design / init)

| Mục | Ghi chú |
|-----|---------|
| Môn seed demo thứ 2 | Lý hoặc Anh — chọn khi nhập nội dung |
| Giá gói Free/Cơ bản/Pro | Nháp ở `13` §4; chốt khi thu tiền |
| Copy ToS / Privacy cuối | Trước public (`12`) |
| Tinh chỉnh taxonomy Toán | Được phép sau seed; không cần họp lại toàn BA |

---

## 5. File trong bản chốt

| File | Vai trò |
|------|---------|
| [00-Muc-luc.md](./00-Muc-luc.md) | Mục lục bản chốt |
| [00-QUYET-DINH-CHOT.md](./00-QUYET-DINH-CHOT.md) | **File này** — override khi mâu thuẫn |
| [00-Tom-tat-dieu-hanh.md](./00-Tom-tat-dieu-hanh.md) | Tóm tắt 1 trang |
| [01](./01-Tong-quan-san-pham.md) … [13](./13-Luong-man-hinh-va-chuc-nang.md) | Chi tiết (đã chỉnh chỗ freeze) |

Không đưa vào bản chốt: `02` (đã subsume bởi `03`+`09`), `08` nguồn, thư mục `cau-truc-cau-hoi-bo-mon-khac/` (research).

**Thứ tự ưu tiên khi mâu thuẫn:** `00-QUYET-DINH-CHOT` → `09` → `06` → các file còn lại.

---

## 6. Changelog

| Version | Ngày | Thay đổi |
|---------|------|----------|
| 1.0-freeze | 2026-11-24 | Freeze lần đầu: 8 quyết định họp; P1 AI parse API key user; RBAC multi-role + tạo đề theo permission; bổ sung checklist §7 #13–17 |
