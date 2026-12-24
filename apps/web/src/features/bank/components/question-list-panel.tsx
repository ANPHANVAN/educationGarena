import Link from 'next/link';
import { Grid3x3, Layers, Plus } from 'lucide-react';
import { PERMISSIONS } from '@educational-arena/shared';
import { BackLink } from '@/components/back-link';
import { NoAccessNotice } from '@/components/no-access-notice';
import { Pagination } from '@/components/pagination';
import { buttonClassName } from '@/components/ui/button';
import { requireCurrentUser } from '@/features/auth/session';
import type { PageSearchParams } from '@/lib/search-params';
import { toQuestionListQuery, toQuestionSearch } from '../question-query';
import { getBankLookups, listQuestions } from '../server-api';
import { QuestionFilters } from './question-filters';
import { QuestionList } from './question-list';

export async function QuestionListPanel({ searchParams }: { searchParams: PageSearchParams }) {
  const user = await requireCurrentUser();
  const header = (
    <>
      <BackLink href="/app">Về trang chính</BackLink>
      <h1 className="text-3xl">Ngân hàng câu hỏi</h1>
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

  const query = toQuestionListQuery(await searchParams);
  const [lookups, page] = await Promise.all([getBankLookups(), listQuestions(query)]);
  const canWrite = user.permissions.includes(PERMISSIONS.BANK_WRITE);

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        {header}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm tabular-nums text-ink-muted">{page.total} câu hỏi</p>
          <div className="flex flex-wrap gap-2">
            <Link href="/app/bank/inventory" className={buttonClassName('secondary')}>
              <Grid3x3 aria-hidden className="size-4" />
              Tồn kho
            </Link>
            <Link href="/app/bank/stimuli" className={buttonClassName('secondary')}>
              <Layers aria-hidden className="size-4" />
              Ngữ liệu chung
            </Link>
            {canWrite ? (
              <Link href="/app/bank/new" className={buttonClassName('primary')}>
                <Plus aria-hidden className="size-4" />
                Tạo câu hỏi
              </Link>
            ) : null}
          </div>
        </div>
      </div>
      {query.stimulusId ? (
        <p className="flex flex-wrap items-center gap-2 text-sm text-ink">
          Đang xem các câu cùng một ngữ liệu.
          <Link
            href={`/app/bank${toQuestionSearch({ ...query, stimulusId: undefined, page: 1 })}`}
            className="inline-flex min-h-11 items-center font-medium text-primary underline-offset-2 hover:underline"
          >
            Xem tất cả câu
          </Link>
        </p>
      ) : null}
      <QuestionFilters lookups={lookups} query={query} />
      {page.items.length === 0 ? (
        <div className="rounded-lg border border-line bg-surface p-6">
          <h2 className="text-lg font-semibold">Chưa có câu hỏi nào khớp bộ lọc</h2>
          <p className="mt-2 max-w-prose text-ink-muted">
            {canWrite
              ? 'Đổi bộ lọc, hoặc tạo câu hỏi đầu tiên cho chủ đề này.'
              : 'Đổi bộ lọc để xem câu hỏi khác.'}
          </p>
        </div>
      ) : (
        <QuestionList questions={page.items} lookups={lookups} />
      )}
      <Pagination
        page={page.page}
        pageSize={page.pageSize}
        total={page.total}
        hrefFor={(target) => `/app/bank${toQuestionSearch({ ...query, ...target })}`}
      />
    </section>
  );
}
