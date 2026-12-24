import Link from 'next/link';
import { Copy } from 'lucide-react';
import { PERMISSIONS } from '@educational-arena/shared';
import { BackLink } from '@/components/back-link';
import { MathText } from '@/components/math-text';
import { NoAccessNotice } from '@/components/no-access-notice';
import { Pagination } from '@/components/pagination';
import { requireCurrentUser } from '@/features/auth/session';
import {
  toPageQuery,
  toPageSearchParams,
  toSearchSuffix,
  type PageSearchParams,
} from '@/lib/search-params';
import { findLookupName } from '../labels';
import { getBankLookups, listReviewQueue } from '../server-api';
import { QuestionTag } from '../components/question-tag';

export async function ReviewQueuePanel({ searchParams }: { searchParams: PageSearchParams }) {
  const user = await requireCurrentUser();
  const header = (
    <>
      <BackLink href="/app">Về trang chính</BackLink>
      <h1 className="text-3xl">Duyệt câu</h1>
    </>
  );
  if (!user.permissions.includes(PERMISSIONS.BANK_REVIEW)) {
    return (
      <section className="flex flex-col gap-4">
        {header}
        <NoAccessNotice />
      </section>
    );
  }

  const query = toPageQuery(await searchParams);
  const [lookups, page] = await Promise.all([getBankLookups(), listReviewQueue(query)]);

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        {header}
        <p className="text-sm tabular-nums text-ink-muted">{page.total} câu chờ duyệt</p>
      </div>
      {page.items.length === 0 ? (
        <div className="rounded-lg border border-line bg-surface p-6">
          <h2 className="text-lg font-semibold">Không còn câu nào chờ duyệt</h2>
          <p className="mt-2 max-w-prose text-ink-muted">
            Câu giáo viên nộp vào kho hệ thống sẽ hiện ở đây.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
          {page.items.map((question) => (
            <li key={question.id}>
              <Link
                href={`/app/bank/review/${question.id}`}
                className="flex min-h-11 flex-col gap-2 px-4 py-3 hover:bg-sunken"
              >
                <span className="line-clamp-3 text-ink">
                  <MathText text={question.stem} />
                </span>
                <span className="flex flex-wrap items-center gap-2">
                  <QuestionTag>
                    {findLookupName(lookups.itemFormats, question.itemFormat)}
                  </QuestionTag>
                  <QuestionTag>
                    {findLookupName(lookups.cognitiveLevels, question.cognitiveLevel)}
                  </QuestionTag>
                  <QuestionTag>{question.primaryTopic.name}</QuestionTag>
                  {question.duplicateCount > 0 ? (
                    <QuestionTag tone="flag">
                      <Copy aria-hidden className="size-3" />
                      Trùng đề với {question.duplicateCount} câu
                    </QuestionTag>
                  ) : null}
                  <span className="text-xs text-ink-subtle">{question.authorName}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <Pagination
        page={page.page}
        pageSize={page.pageSize}
        total={page.total}
        hrefFor={(target) => `/app/bank/review${toSearchSuffix(toPageSearchParams(target))}`}
      />
    </section>
  );
}
