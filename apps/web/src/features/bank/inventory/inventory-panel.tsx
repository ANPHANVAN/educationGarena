import Link from 'next/link';
import {
  INVENTORY_FORMAT_ORDER,
  INVENTORY_OWNERSHIP_LAYERS,
  PERMISSIONS,
  inventoryQuerySchema,
  type InventoryQuery,
  type ItemFormat,
} from '@educational-arena/shared';
import { BackLink } from '@/components/back-link';
import { NoAccessNotice } from '@/components/no-access-notice';
import { Button } from '@/components/ui/button';
import { SelectField } from '@/components/ui/select-field';
import { requireCurrentUser } from '@/features/auth/session';
import type { PageSearchParams } from '@/lib/search-params';
import { findLookupName } from '../labels';
import { getBankLookups, getInventory } from '../server-api';
import { InventoryGrid } from './inventory-grid';

function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function toInventorySearch(query: InventoryQuery, itemFormat: ItemFormat): string {
  const search = new URLSearchParams({ subjectId: query.subjectId, itemFormat });
  if (query.gradeCode) search.set('gradeCode', query.gradeCode);
  if (query.ownershipLayer) search.set('ownershipLayer', query.ownershipLayer);
  return `?${search}`;
}

export async function InventoryPanel({ searchParams }: { searchParams: PageSearchParams }) {
  const user = await requireCurrentUser();
  const header = (
    <>
      <BackLink href="/app/bank">Về ngân hàng câu hỏi</BackLink>
      <h1 className="text-3xl">Tồn kho câu hỏi</h1>
    </>
  );
  if (!user.permissions.includes(PERMISSIONS.BANK_READ)) {
    return (
      <section className="flex flex-col gap-4">
        {header}
        <NoAccessNotice />
      </section>
    );
  }

  const lookups = await getBankLookups();
  const raw = await searchParams;
  const parsed = inventoryQuerySchema.safeParse({
    subjectId: firstValue(raw.subjectId) ?? lookups.subjects[0]?.id,
    gradeCode: firstValue(raw.gradeCode),
    ownershipLayer: firstValue(raw.ownershipLayer),
  });
  const query: InventoryQuery | null = parsed.success
    ? parsed.data
    : lookups.subjects[0]
      ? { subjectId: lookups.subjects[0].id }
      : null;
  const subject = lookups.subjects.find((candidate) => candidate.id === query?.subjectId);
  if (!query || !subject) {
    return (
      <section className="flex flex-col gap-4">
        {header}
        <p className="text-ink-muted">Chưa có môn nào trong hệ thống.</p>
      </section>
    );
  }
  const requestedFormat = firstValue(raw.itemFormat);
  const itemFormat =
    INVENTORY_FORMAT_ORDER.find((format) => format === requestedFormat) ??
    INVENTORY_FORMAT_ORDER[0]!;
  const grid = await getInventory(query);

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        {header}
        <p className="max-w-prose text-sm text-ink-muted">
          Số câu sẵn sàng dùng mà bạn được bốc vào đề: của bạn, kho hệ thống và trung tâm. Chủ đề
          cha cộng cả câu của chủ đề con. Bấm một ô để xem các câu đó.
        </p>
      </div>

      <form
        method="get"
        action="/app/bank/inventory"
        className="grid gap-3 rounded-lg border border-line bg-surface p-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <input type="hidden" name="itemFormat" value={itemFormat} />
        <SelectField label="Môn" name="subjectId" defaultValue={query.subjectId}>
          {lookups.subjects.map((option) => (
            <option key={option.id} value={option.id}>
              {option.name}
            </option>
          ))}
        </SelectField>
        <SelectField label="Lớp" name="gradeCode" defaultValue={query.gradeCode ?? ''}>
          <option value="">Tất cả</option>
          {lookups.gradeLevels.map((option) => (
            <option key={option.code} value={option.code}>
              {option.name}
            </option>
          ))}
        </SelectField>
        <SelectField
          label="Lớp sở hữu"
          name="ownershipLayer"
          defaultValue={query.ownershipLayer ?? ''}
        >
          <option value="">Tất cả</option>
          {INVENTORY_OWNERSHIP_LAYERS.map((layer) => (
            <option key={layer} value={layer}>
              {findLookupName(lookups.ownershipLayers, layer)}
            </option>
          ))}
        </SelectField>
        <div className="flex items-end">
          <Button type="submit" variant="secondary">
            Xem tồn kho
          </Button>
        </div>
      </form>

      <nav aria-label="Dạng thức" className="flex flex-wrap gap-2">
        {INVENTORY_FORMAT_ORDER.map((format) => {
          const isCurrent = format === itemFormat;
          return (
            <Link
              key={format}
              href={`/app/bank/inventory${toInventorySearch(query, format)}`}
              aria-current={isCurrent ? 'page' : undefined}
              className={`inline-flex min-h-11 items-center rounded-md border px-4 text-sm font-medium ${
                isCurrent
                  ? 'border-primary bg-primary-subtle text-primary'
                  : 'border-line bg-surface text-ink-muted hover:bg-sunken'
              }`}
            >
              {findLookupName(lookups.itemFormats, format)}
            </Link>
          );
        })}
      </nav>

      <p className="text-sm tabular-nums text-ink-muted">
        {grid.totalQuestions} câu dùng được trong môn {subject.name}. Ô đủ khi có từ{' '}
        {grid.minPerCell} câu.
      </p>

      <InventoryGrid
        grid={grid}
        subject={subject}
        itemFormat={itemFormat}
        query={query}
        lookups={lookups}
      />
    </section>
  );
}
