# Clean code

## Đặt tên

- Biến nói **nó chứa gì**, kèm đơn vị/dạng khi không hiển nhiên: `durationMinutes`, `expiresAt`, `questionIds`, `scoreByStudentId`. Không `data`, `res`, `tmp`, `item`, `obj`, `val`, `x`.
- Boolean đọc như câu hỏi đúng/sai: `isLocked`, `hasSubmitted`, `canEditExam`.
- Hàm là **động từ + tân ngữ**, nói hàm làm gì: `lockExamVersion`, `calculateScore`, `findActiveDeliveryByShareCode`. Không `handle`, `process`, `doStuff`, `manage` trừ khi đúng là handler của framework.
- Tiền tố có nghĩa cố định: `find*` có thể trả `null`; `get*` không có thì ném lỗi; `list*` trả mảng; `is/has/can*` trả boolean; `to*`/`map*` chuyển đổi thuần.
- Dùng từ của domain (xem `docs/architecture/02-data-dictionary.md`): đề, phiên bản đề, lượt giao, bài làm. Một khái niệm một tên trong toàn repo.
- Viết tắt chỉ khi phổ biến (`id`, `dto`, `url`). Callback một dòng được `(u) => u.id`; callback nhiều dòng phải tên đầy đủ.

## Một hàm, một mức trừu tượng

Hàm cấp cao đọc như văn: các bước là lời gọi có tên. Chi tiết (vòng lặp, map, parse, format) nằm ở hàm cấp thấp hơn.

```ts
// ❌ trộn bước nghiệp vụ với vòng lặp gom permission
async login(input) {
  const user = await this.users.findByEmail(input.email);
  if (!user || !(await this.passwords.verify(user, input.password))) throw invalidCredentials();
  const permissionSet = new Set<string>();
  for (const ur of user.roles) for (const rp of ur.role.permissions) permissionSet.add(rp.permission.code);
  ...
}

// ✅
async login(input) {
  const user = await this.findUserWithValidPassword(input);
  const sessionUser = toSessionUser(user);
  const sessionId = await this.sessions.create(sessionUser);
  return { sessionId, user: sessionUser };
}
```

## Không chia nhỏ quá

Chỉ tách hàm khi **ít nhất một** điều đúng: tên mới che được ≥2 dòng chi tiết ở mức thấp hơn; dùng lại ≥2 chỗ; cần test riêng (rule chấm, validate); hoặc là ranh giới lớp (controller → service → port).

```ts
// ❌ wrapper không thêm gì
private getUserId(user: User) { return user.id; }
private async saveExam(exam: Exam) { return this.exams.save(exam); }

// ✅ inline
await this.exams.save(exam);
```

Service method gọi thẳng repository vẫn hợp lệ: đó là ranh giới lớp, không phải wrapper thừa.

## Luồng điều khiển

- Guard clause + return sớm; tối đa 2 mức lồng `if`/vòng lặp.
- Không magic string/number: status, format, permission, error code lấy từ `@educational-arena/shared`.
- Hàm > ~40 dòng hoặc > 3 tham số cùng kiểu: cân nhắc tách bước hoặc gom tham số thành object có tên.
- Không flag boolean đổi hành vi hàm (`createExam(input, true)`); tách hai hàm có tên.
- Comment chỉ cho bất biến/quyết định code không tự nói được; không comment kể lại code.
