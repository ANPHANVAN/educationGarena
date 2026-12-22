import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { listMenuItemsFor } from '@educational-arena/shared';
import { requireCurrentUser } from '@/features/auth/session';

export async function HomeHub() {
  const user = await requireCurrentUser();
  const menuItems = listMenuItemsFor(user.permissions);

  return (
    <section className="flex flex-col gap-6">
      <h1 className="text-3xl">Xin chào, {user.displayName}</h1>

      {menuItems.length === 0 ? (
        <div className="rounded-lg border border-line bg-surface p-6">
          <h2 className="text-lg font-semibold">Tài khoản chưa được cấp chức năng nào</h2>
          <p className="mt-2 max-w-prose text-ink-muted">
            Liên hệ giáo viên hoặc quản trị trung tâm để được cấp quyền. Sau khi được cấp, tải
            lại trang này là thấy chức năng mới, không cần đăng nhập lại.
          </p>
        </div>
      ) : (
        <nav aria-label="Chức năng">
          <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
            {menuItems.map((item) => (
              <li key={item.key}>
                <Link
                  href={item.href}
                  className="flex min-h-11 items-center justify-between gap-4 px-4 py-3 hover:bg-sunken"
                >
                  <span className="flex flex-col">
                    <span className="font-semibold text-ink">{item.label}</span>
                    <span className="text-sm text-ink-muted">{item.description}</span>
                  </span>
                  <ChevronRight aria-hidden className="size-5 shrink-0 text-ink-subtle" />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </section>
  );
}
