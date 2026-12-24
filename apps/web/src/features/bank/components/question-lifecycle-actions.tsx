'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  LIFECYCLE_ACTIONS,
  type LifecycleAction,
  type QuestionAction,
  type QuestionStatus,
} from '@educational-arena/shared';
import { Button } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/form-alert';
import { ApiError } from '@/lib/api';
import { QUESTION_STATUS_LABELS } from '../labels';
import { transitionQuestion } from '../api';

type AuthorAction = Exclude<LifecycleAction, 'approve' | 'reject'>;

const AUTHOR_ACTIONS: Record<AuthorAction, { label: string; hint: string }> = {
  [LIFECYCLE_ACTIONS.PUBLISH]: {
    label: 'Đánh dấu sẵn sàng dùng',
    hint: 'Câu sẵn sàng dùng mới được bốc vào đề thi chính thức. Bạn vẫn sửa được sau đó.',
  },
  [LIFECYCLE_ACTIONS.SUBMIT_REVIEW]: {
    label: 'Nộp vào kho hệ thống',
    hint: 'Câu chuyển sang kho hệ thống và khóa sửa cho tới khi người duyệt xử lý xong.',
  },
  [LIFECYCLE_ACTIONS.ARCHIVE]: {
    label: 'Lưu trữ',
    hint: 'Câu lưu trữ không vào đề mới; đề đã khóa vẫn giữ nguyên.',
  },
  [LIFECYCLE_ACTIONS.UNARCHIVE]: {
    label: 'Bỏ lưu trữ',
    hint: 'Câu trở lại trạng thái sẵn sàng dùng.',
  },
};

const LOCKED_NOTICE: Partial<Record<QuestionStatus, string>> = {
  in_review: 'Câu đang chờ duyệt nên tạm khóa sửa.',
  archived: 'Câu đang lưu trữ. Bỏ lưu trữ để sửa hoặc dùng lại.',
};

type QuestionLifecycleActionsProps = {
  questionId: string;
  status: QuestionStatus;
  allowedActions: QuestionAction[];
};

/** Status moves an author (or a reviewer on system questions) makes from the detail page. */
export function QuestionLifecycleActions({
  questionId,
  status,
  allowedActions,
}: QuestionLifecycleActionsProps) {
  const router = useRouter();
  const [pendingAction, setPendingAction] = useState<AuthorAction | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const actions = (Object.keys(AUTHOR_ACTIONS) as AuthorAction[]).filter((action) =>
    allowedActions.includes(action),
  );
  const notice = LOCKED_NOTICE[status];
  if (actions.length === 0 && !notice) return null;

  async function runAction(action: AuthorAction) {
    setPendingAction(action);
    setErrorMessage(null);
    try {
      await transitionQuestion(questionId, action);
      router.refresh();
    } catch (error) {
      setErrorMessage(
        error instanceof ApiError ? error.message : 'Không thực hiện được. Thử lại sau ít phút.',
      );
    } finally {
      setPendingAction(null);
    }
  }

  return (
    <section className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-4 sm:p-6">
      <h2 className="text-xl">Trạng thái: {QUESTION_STATUS_LABELS[status]}</h2>
      {notice ? <p className="text-sm text-ink-muted">{notice}</p> : null}
      <ul className="flex flex-col gap-3">
        {actions.map((action) => (
          <li key={action} className="flex flex-col items-start gap-1">
            <Button
              variant="secondary"
              onClick={() => runAction(action)}
              disabled={pendingAction !== null}
            >
              {pendingAction === action ? 'Đang xử lý…' : AUTHOR_ACTIONS[action].label}
            </Button>
            <p className="text-xs text-ink-subtle">{AUTHOR_ACTIONS[action].hint}</p>
          </li>
        ))}
      </ul>
      {errorMessage ? <FormAlert tone="error">{errorMessage}</FormAlert> : null}
    </section>
  );
}
