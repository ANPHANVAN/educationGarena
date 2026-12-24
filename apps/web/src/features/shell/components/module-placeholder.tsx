import { findMenuItem, type AppMenuKey } from '@educational-arena/shared';
import { BackLink } from '@/components/back-link';
import { requireCurrentUser } from '@/features/auth/session';

/** Shell route for a module not built yet; gated by the same permission as its menu entry. */
export async function ModulePlaceholder({ menuKey }: { menuKey: AppMenuKey }) {
  const user = await requireCurrentUser();
  const item = findMenuItem(menuKey);
  if (!item) throw new Error(`Unknown menu key: ${menuKey}`);
  const isAllowed = user.permissions.includes(item.requiredPermission);

  return (
    <section className="flex flex-col gap-4">
      <BackLink href="/app" label="Về trang chính" />
      <h1 className="text-3xl">{item.label}</h1>
      <p className="max-w-prose text-ink-muted">
        {isAllowed
          ? 'Chức năng này đang được xây dựng.'
          : 'Tài khoản của bạn chưa được cấp quyền dùng chức năng này.'}
      </p>
    </section>
  );
}
