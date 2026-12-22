import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { QuestionListQuery, QuestionPage } from '@educational-arena/shared';
import { buttonClassName } from '@/components/ui/button';
import { toQuestionSearch } from '../question-query';

type QuestionPaginationProps = { page: QuestionPage; query: QuestionListQuery };

export function QuestionPagination({ page, query }: QuestionPaginationProps) {
  const pageCount = Math.max(1, Math.ceil(page.total / page.pageSize));
  if (pageCount === 1) return null;
  const hrefFor = (targetPage: number) => `/app/bank${toQuestionSearch({ ...query, page: targetPage })}`;

  return (
    <nav aria-label="Phân trang" className="flex items-center justify-between gap-4">
      {page.page > 1 ? (
        <Link href={hrefFor(page.page - 1)} className={buttonClassName('secondary')}>
          <ChevronLeft aria-hidden className="size-4" />
          Trang trước
        </Link>
      ) : (
        <span />
      )}
      <span className="text-sm tabular-nums text-ink-muted">
        Trang {page.page} / {pageCount}
      </span>
      {page.page < pageCount ? (
        <Link href={hrefFor(page.page + 1)} className={buttonClassName('secondary')}>
          Trang sau
          <ChevronRight aria-hidden className="size-4" />
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}
