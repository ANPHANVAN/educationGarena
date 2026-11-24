# BA Demo — Mục lục tài liệu sơ bộ

> Phiên bản: 0.2 (sơ bộ)  
> Ngày: 2026-11-11  
> Phạm vi: Startup cá nhân (2 dev junior–middle + 1 giáo viên), vốn hạn chế; **đa môn ngay MVP** (Toán seed sâu); chưa làm riêng Văn / Tin / Công nghệ  
> Mục tiêu tài liệu: làm rõ nghiệp vụ trước khi thiết kế kiến trúc / code

## Danh sách tài liệu

| # | File | Nội dung |
|---|------|----------|
| 00 | [00-Tom-tat-dieu-hanh.md](./00-Tom-tat-dieu-hanh.md) | Tóm tắt 1 trang |
| 01 | [01-Tong-quan-san-pham.md](./01-Tong-quan-san-pham.md) | Bài toán kinh doanh, core vs phụ, đối thủ, demo Bộ GD&ĐT |
| 02 | [02-Nghiep-vu-Toan-cau-truc-de-thi.md](./02-Nghiep-vu-Toan-cau-truc-de-thi.md) | Logic ngành Toán: THPT, kiểm tra 10–12, thi vào 10, cấp độ tư duy |
| 03 | [03-Ma-tran-va-sinh-de.md](./03-Ma-tran-va-sinh-de.md) | Khung bài thi (trước ma trận), ma trận, “bốc câu”, quy tắc sinh đề, scoring |
| 04 | [04-Doi-tuong-va-mo-hinh-nghiep-vu.md](./04-Doi-tuong-va-mo-hinh-nghiep-vu.md) | Actors, entity nghiệp vụ, quan hệ, luồng chính |
| 05 | [05-Ngan-hang-cau-hoi.md](./05-Ngan-hang-cau-hoi.md) | Cách quản lý câu hỏi, metadata, nhập liệu, chất lượng |
| 06 | [06-MVP-uu-tien-va-pham-vi.md](./06-MVP-uu-tien-va-pham-vi.md) | **MVP đa môn**, ĐGNL trộn môn, cái làm / để ngỏ (Văn–Tin–CN) |
| 07 | [07-Mo-rong-nhieu-mon.md](./07-Mo-rong-nhieu-mon.md) | Nhiều môn + template kỳ + stimulus + mở rộng sau |
| 08 | [08-Nguon-tham-chieu.md](./08-Nguon-tham-chieu.md) | Nguồn research, ghi chú cập nhật |
| 09 | [09-Dac-ta-de-va-quy-tac-da-chot.md](./09-Dac-ta-de-va-quy-tac-da-chot.md) | **Đặc tả đề + quyết định đã chốt** (VDC, short, Đ/S mức theo câu, COARSE/FINE) |
| 10 | [10-Danh-muc-chu-de-Toan-seed.md](./10-Danh-muc-chu-de-Toan-seed.md) | Danh mục chủ đề Toán seed từ đề/ôn các năm |
| 11 | [11-Chu-thich.md](./11-Chu-thich.md) | **Chú thích thuật ngữ** — một nơi tra cứu; lần đầu mỗi tài liệu nhắc tới thì dẫn link về đây |
| 12 | [12-Phap-ly-va-rui-ro.md](./12-Phap-ly-va-rui-ro.md) | Checklist pháp lý ngắn: bản quyền, dữ liệu HS, TMĐT, marketing |
| 13 | [13-Luong-man-hinh-va-chuc-nang.md](./13-Luong-man-hinh-va-chuc-nang.md) | Luồng màn hình nghiệp vụ + nền tảng (master data, RBAC, log, config) |
| — | [cau-truc-cau-hoi-bo-mon-khac/](./cau-truc-cau-hoi-bo-mon-khac/00-Muc-luc.md) | Cấu trúc đề & dạng câu **các môn khác** (toàn ngành) |

## Cách đọc đề xuất

1. Đọc **01** + **00-Tom-tat** để thống nhất “core là gì”.  
2. Đọc **06** (phạm vi MVP đa môn) + **07** (môn ↔ template, stimulus, ĐGNL).  
3. Đọc **02 + 03** + **09** (đặc tả, VDC, short, Đ/S **mức theo câu**).  
4. Đọc **10** khi seed taxonomy Toán; **04 + 05** cho model & bank.  
5. Thư mục **cau-truc-cau-hoi-bo-mon-khac/** khi cần toàn ngành.  
6. Gặp thuật ngữ lạ (COARSE, YCCĐ, ExamVersion…) thì mở **[11 — Chú thích](./11-Chu-thich.md)**. Mỗi tài liệu chỉ gắn link ở **lần xuất hiện đầu** của thuật ngữ.

## Phân biệt thư mục

- `BA Demo/` — tài liệu research + BA sơ bộ (lịch sử / tham khảo).  
- **[`BA chốt/`](../BA%20chốt/00-Muc-luc.md)** — **Source of truth** đã freeze **2026-11-24** (v1.0-freeze). Design / code / plan bám bản chốt; đọc trước [`00-QUYET-DINH-CHOT.md`](../BA%20chốt/00-QUYET-DINH-CHOT.md).
