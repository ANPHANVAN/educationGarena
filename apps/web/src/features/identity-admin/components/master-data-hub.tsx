import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import {
  listMasterDataEntriesFor,
  MASTER_DATA_GROUPS,
  type MasterDataEntry,
  type MasterDataGroup,
} from '@educational-arena/shared';
import { AccessDenied } from '@/components/access-denied';
import { requireCurrentUser } from '@/features/auth/session';
import { AdminPageHeader } from './admin-page-header';

const GROUP_TITLES: Record<MasterDataGroup, string> = {
  [MASTER_DATA_GROUPS.ACCESS]: 'Tài khoản và phân quyền',
  [MASTER_DATA_GROUPS.CATALOG]: 'Danh mục nội dung',
};

function MasterDataRow({ entry }: { entry: MasterDataEntry }) {
  const text = (
    <span className="flex flex-col">
      <span className="font-semibold text-ink">{entry.label}</span>
      <span className="text-sm text-ink-muted">{entry.description}</span>
    </span>
  );

  if (!entry.href) {
    return (
      <div className="flex min-h-11 items-center justify-between gap-4 px-4 py-3">
        {text}
        <span className="shrink-0 text-xs text-ink-subtle">Chưa mở</span>
      </div>
    );
  }
  return (
    <Link
      href={entry.href}
      className="flex min-h-11 items-center justify-between gap-4 px-4 py-3 hover:bg-sunken"
    >
      {text}
      <ChevronRight aria-hidden className="size-5 shrink-0 text-ink-subtle" />
    </Link>
  );
}

export async function MasterDataHub() {
  const user = await requireCurrentUser();
  const entries = listMasterDataEntriesFor(user.permissions);
  if (entries.length === 0) return <AccessDenied title="Master data" />;

  const groups = Object.values(MASTER_DATA_GROUPS)
    .map((group) => ({ group, entries: entries.filter((entry) => entry.group === group) }))
    .filter(({ entries: groupEntries }) => groupEntries.length > 0);

  return (
    <section className="flex flex-col gap-8">
      <AdminPageHeader backHref="/app" backLabel="Về trang chính" title="Master data">
        Danh mục dùng chung toàn hệ thống và phân quyền tài khoản.
      </AdminPageHeader>

      {groups.map(({ group, entries: groupEntries }) => (
        <nav key={group} aria-labelledby={`master-data-${group}`} className="flex flex-col gap-3">
          <h2 id={`master-data-${group}`} className="text-xl">
            {GROUP_TITLES[group]}
          </h2>
          <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
            {groupEntries.map((entry) => (
              <li key={entry.key}>
                <MasterDataRow entry={entry} />
              </li>
            ))}
          </ul>
        </nav>
      ))}
    </section>
  );
}
