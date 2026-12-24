import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { PAGE_SIZE_OPTIONS, type PageQuery } from '@educational-arena/shared';
import { buttonClassName } from '@/components/ui/button';
import { PageSizeSelect } from './page-size-select';

type PaginationProps = PageQuery & {
  total: number;
  /** URL of the same list at another page or size, keeping the current filters. */
  hrefFor: (target: PageQuery) => string;
};

export function Pagination({ page, pageSize, total, hrefFor }: PaginationProps) {
  if (total <= PAGE_SIZE_OPTIONS[0]) return null;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const sizeOptions = PAGE_SIZE_OPTIONS.map((size) => ({
    pageSize: size,
    href: hrefFor({ page: 1, pageSize: size }),
  }));

  return (
    <nav aria-label="Phân trang" className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex flex-wrap items-center gap-4">
        <PageSizeSelect pageSize={pageSize} options={sizeOptions} />
        <span className="text-sm tabular-nums text-ink-muted">
          Trang {page} / {pageCount}
        </span>
      </div>
      <div className="flex gap-2">
        {page > 1 ? (
          <Link href={hrefFor({ page: page - 1, pageSize })} className={buttonClassName('secondary')}>
            <ChevronLeft aria-hidden className="size-4" />
            Trang trước
          </Link>
        ) : null}
        {page < pageCount ? (
          <Link href={hrefFor({ page: page + 1, pageSize })} className={buttonClassName('secondary')}>
            Trang sau
            <ChevronRight aria-hidden className="size-4" />
          </Link>
        ) : null}
      </div>
    </nav>
  );
}
