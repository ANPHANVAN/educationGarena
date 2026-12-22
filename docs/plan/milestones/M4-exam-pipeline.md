# M4 — Exam pipeline (dọc)

> **Status:** todo · M3 done 2026-12-22 (seed 43 câu demo, `InventoryService.countByCells`)  
> BA: `03`, `09`, `13` §3.3 + §7 #1–8 · ADR-03

---

## Mục tiêu

Hai lối vào **cùng** pipeline đặc tả → validate → khóa (snapshot):

1. **Fixed picker** (đường hẹp, ship sớm trong M4)  
2. **Matrix** template → khung → COARSE/FINE → chọn phần → sinh + shortage → trộn môn → xáo  

Mọi bước có UI + service + ports; **lock dùng TransactionPort / UoW**.

---

## Done khi (bám `06` §8 một phần)

- [ ] Fixed: chọn câu → draft spec → validate tối thiểu → **lock** + snapshot  
- [ ] Matrix: template seed Toán → ma trận 2 chủ đề × 3 mức → sinh ~15 câu  
- [ ] Full TN Toán từ template (hoặc tiến tới trong slice cuối M4)  
- [ ] Trộn ≥2 môn trên blueprint cells (`subject_id`)  
- [ ] Shortage theo ô (và môn)  
- [ ] Validate khớp ma trận trước khóa (`09`)  
- [ ] Xáo câu theo **khối stimulus** + xáo A–D (config trên version)  
- [ ] Audit: `exam.version.lock` (và đổi settings liên quan nếu có)  
- [ ] Kho đề list versions đã khóa  

**Ngoài scope M4:** CBT (M5); export PDF (P1); variants nhiều mã (P1).

**Ghi chú:** Slice file chi tiết cắt **sau M1 Approved** (và khi M3 đủ câu seed demo).

---

## Pattern dự kiến (báo khi code)

- **Unit of Work** lúc lock + snapshot  
- **Factory** tạo version từ matrix vs fixed  
- **Strategy** shuffle / score policy trên frame  
- **Specification** validate cells vs spec
