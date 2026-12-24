import type { ReactNode } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Pencil, Plus } from 'lucide-react';
import {
  ERROR_CODES,
  PERMISSIONS,
  STIMULUS_ACTIONS,
  type StimulusDetail,
} from '@educational-arena/shared';
import { BackLink } from '@/components/back-link';
import { MathText } from '@/components/math-text';
import { NoAccessNotice } from '@/components/no-access-notice';
import { Pagination } from '@/components/pagination';
import { buttonClassName } from '@/components/ui/button';
import { requireCurrentUser } from '@/features/auth/session';
import { ApiError } from '@/lib/api';
import {
  toPageQuery,
  toPageSearchParams,
  toSearchSuffix,
  type PageSearchParams,
} from '@/lib/search-params';
import { QuestionTag } from '../components/question-tag';
import { BUNDLE_POLICY_LABELS } from '../labels';
import { getBankLookups, getStimulus, listStimuli } from '../server-api';
import { DeleteStimulusButton } from './delete-stimulus-button';
import { StimulusForm } from './stimulus-form';
import { StimulusView } from './stimulus-view';

const NOT_FOUND_CODES = new Set<string>([ERROR_CODES.NOT_FOUND, ERROR_CODES.VALIDATION]);

async function findStimulusOrNotFound(stimulusId: string): Promise<StimulusDetail> {
  try {
    return await getStimulus(stimulusId);
  } catch (error) {
    if (error instanceof ApiError && NOT_FOUND_CODES.has(error.code)) notFound();
    throw error;
  }
}

function AccessGate({ header }: { header: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      {header}
      <NoAccessNotice />
    </section>
  );
}

export async function StimulusListPanel({ searchParams }: { searchParams: PageSearchParams }) {
  const user = await requireCurrentUser();
  const header = (
    <>
      <BackLink href="/app/bank">Về ngân hàng câu hỏi</BackLink>
      <h1 className="text-3xl">Ngữ liệu chung</h1>
    </>
  );
  if (!user.permissions.includes(PERMISSIONS.BANK_READ)) return <AccessGate header={header} />;

  const query = toPageQuery(await searchParams);
  const [lookups, page] = await Promise.all([getBankLookups(), listStimuli(query)]);
  const canWrite = user.permissions.includes(PERMISSIONS.BANK_WRITE);
  const subjectName = (subjectId: string) =>
    lookups.subjects.find((subject) => subject.id === subjectId)?.name ?? '';

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        {header}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="max-w-prose text-sm text-ink-muted">
            Đoạn đề, bảng số liệu hoặc hình dùng chung cho nhiều câu. Gắn ngữ liệu khi soạn câu hỏi.
          </p>
          {canWrite ? (
            <Link href="/app/bank/stimuli/new" className={buttonClassName('primary')}>
              <Plus aria-hidden className="size-4" />
              Tạo ngữ liệu
            </Link>
          ) : null}
        </div>
      </div>
      {page.items.length === 0 ? (
        <div className="rounded-lg border border-line bg-surface p-6">
          <h2 className="text-lg font-semibold">Chưa có ngữ liệu nào</h2>
          <p className="mt-2 max-w-prose text-ink-muted">
            Tạo ngữ liệu khi có nhiều câu cùng đọc một tình huống, ví dụ bài toán thực tế.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
          {page.items.map((stimulus) => (
            <li key={stimulus.id}>
              <Link
                href={`/app/bank/stimuli/${stimulus.id}`}
                className="flex min-h-11 flex-col gap-2 px-4 py-3 hover:bg-sunken"
              >
                <span className="line-clamp-3 text-ink">
                  <MathText text={stimulus.content} />
                </span>
                <span className="flex flex-wrap items-center gap-2">
                  <QuestionTag>{subjectName(stimulus.subjectId)}</QuestionTag>
                  <QuestionTag>{BUNDLE_POLICY_LABELS[stimulus.bundlePolicy].name}</QuestionTag>
                  <span className="text-xs tabular-nums text-ink-subtle">
                    {stimulus.questionCount} câu đang gắn
                  </span>
                  <span className="text-xs text-ink-subtle">
                    {stimulus.isMine ? 'Của bạn' : stimulus.authorName}
                  </span>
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
        hrefFor={(target) => `/app/bank/stimuli${toSearchSuffix(toPageSearchParams(target))}`}
      />
    </section>
  );
}

export async function StimulusDetailPanel({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const stimulus = await findStimulusOrNotFound(id);
  const canEdit = stimulus.allowedActions.includes(STIMULUS_ACTIONS.EDIT);
  const canDelete = stimulus.allowedActions.includes(STIMULUS_ACTIONS.DELETE);

  return (
    <section className="flex flex-col gap-6">
      <BackLink href="/app/bank/stimuli">Về danh sách ngữ liệu</BackLink>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <h1 className="text-3xl">Chi tiết ngữ liệu</h1>
        {canEdit ? (
          <Link
            href={`/app/bank/stimuli/${stimulus.id}/edit`}
            className={buttonClassName('primary')}
          >
            <Pencil aria-hidden className="size-4" />
            Sửa ngữ liệu
          </Link>
        ) : null}
      </div>
      <StimulusView stimulus={stimulus} />
      <p className="flex flex-wrap items-center gap-2 text-sm text-ink">
        <span className="tabular-nums">{stimulus.questionCount} câu đang gắn.</span>
        {stimulus.questionCount > 0 ? (
          <Link
            href={`/app/bank?stimulusId=${stimulus.id}`}
            className="inline-flex min-h-11 items-center font-medium text-primary underline-offset-2 hover:underline"
          >
            Xem các câu cùng ngữ liệu
          </Link>
        ) : null}
      </p>
      <p className="text-xs text-ink-subtle">
        {BUNDLE_POLICY_LABELS[stimulus.bundlePolicy].hint} Tác giả: {stimulus.authorName}.
      </p>
      {canDelete ? <DeleteStimulusButton stimulusId={stimulus.id} /> : null}
    </section>
  );
}

export async function NewStimulusPanel() {
  const user = await requireCurrentUser();
  const header = (
    <>
      <BackLink href="/app/bank/stimuli">Về danh sách ngữ liệu</BackLink>
      <h1 className="text-3xl">Tạo ngữ liệu</h1>
    </>
  );
  if (!user.permissions.includes(PERMISSIONS.BANK_WRITE)) return <AccessGate header={header} />;
  const lookups = await getBankLookups();
  return (
    <section className="flex flex-col gap-6">
      {header}
      <StimulusForm lookups={lookups} />
    </section>
  );
}

export async function EditStimulusPanel({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [stimulus, lookups] = await Promise.all([findStimulusOrNotFound(id), getBankLookups()]);
  const header = (
    <>
      <BackLink href={`/app/bank/stimuli/${stimulus.id}`}>Về chi tiết ngữ liệu</BackLink>
      <h1 className="text-3xl">Sửa ngữ liệu</h1>
    </>
  );
  if (!stimulus.allowedActions.includes(STIMULUS_ACTIONS.EDIT))
    return <AccessGate header={header} />;
  return (
    <section className="flex flex-col gap-6">
      {header}
      <StimulusForm lookups={lookups} stimulus={stimulus} />
    </section>
  );
}
