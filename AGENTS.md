# AGENTS.md

Monorepo pnpm + Turborepo: `apps/api` (NestJS), `apps/web` (Next.js), `packages/shared` (constants, Zod, error codes). Tài liệu kiến trúc ở `docs/architecture/`, kế hoạch và engineering bar ở `docs/plan/`.

## Rules

Rule dùng chung cho mọi agent nằm ở `.agents/rules/`. Trước khi sửa file thuộc phạm vi bên dưới, đọc và tuân thủ rule tương ứng.

| Rule | Áp dụng khi sửa |
|------|-----------------|
| `.agents/rules/clean-code.md` | `apps/**/*.ts(x)`, `packages/**/*.ts` |
| `.agents/rules/api-architecture.md` | `apps/api/src/**` |
| `.agents/rules/api-transaction-clock.md` | `apps/api/src/**` |
| `.agents/rules/web-architecture.md` | `apps/web/src/**` |
| `.agents/rules/ui.md` | `apps/web/**/*.tsx`, `apps/web/**/*.css` |
| `.agents/rules/commit.md` | Mọi lần tạo commit |

Thêm hoặc đổi phạm vi rule: sửa file trong `.agents/rules/`, cập nhật bảng này và file trỏ tương ứng trong `.cursor/rules/*.mdc` (giữ `globs` khớp cột phạm vi).

## Skills

Skill dùng chung nằm ở `.agents/skills/<name>/SKILL.md`; `.cursor/skills/<name>` là symlink tới đó. Thêm skill mới: tạo trong `.agents/skills/` rồi `ln -s ../../.agents/skills/<name> .cursor/skills/<name>`.

| Skill | Dùng khi |
|-------|----------|
| `.agents/skills/no-ai-slop` | Tạo hoặc review UI `apps/web` (chỉ Layer 1, xem `ui.md`) |

Hướng dẫn riêng từng app: `apps/api/AGENTS.md`, `apps/web/AGENTS.md`.
