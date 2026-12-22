'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, Undo2 } from 'lucide-react';
import { LIFECYCLE_ACTIONS, REVIEW_NOTE_MAX_LENGTH } from '@educational-arena/shared';
import { Button } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/form-alert';
import { TextareaField } from '@/components/ui/textarea-field';
import { ApiError } from '@/lib/api';
import { transitionQuestion } from '../api';

type Decision = typeof LIFECYCLE_ACTIONS.APPROVE | typeof LIFECYCLE_ACTIONS.REJECT;

const NOTE_REQUIRED = 'Nhập lý do trả lại để tác giả sửa';

export function ReviewDecisionForm({ questionId }: { questionId: string }) {
  const router = useRouter();
  const [note, setNote] = useState('');
  const [noteError, setNoteError] = useState<string | undefined>();
  const [pending, setPending] = useState<Decision | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function decide(decision: Decision) {
    const trimmedNote = note.trim();
    if (decision === LIFECYCLE_ACTIONS.REJECT && !trimmedNote) {
      setNoteError(NOTE_REQUIRED);
      return;
    }
    setNoteError(undefined);
    setErrorMessage(null);
    setPending(decision);
    try {
      await transitionQuestion(questionId, decision, trimmedNote || undefined);
      router.push('/app/bank/review');
      router.refresh();
    } catch (error) {
      if (error instanceof ApiError && error.fieldErrors.note) {
        setNoteError(error.fieldErrors.note);
      } else {
        setErrorMessage(
          error instanceof ApiError
            ? error.message
            : 'Không lưu được quyết định. Thử lại sau ít phút.',
        );
      }
      setPending(null);
    }
  }

  return (
    <section className="flex flex-col gap-4 rounded-lg border border-line bg-surface p-4 sm:p-6">
      <h2 className="text-xl">Quyết định</h2>
      <TextareaField
        label="Ghi chú cho tác giả"
        hint="Bắt buộc khi trả lại. Câu bị trả lại về Nháp, vẫn ở kho hệ thống."
        value={note}
        maxLength={REVIEW_NOTE_MAX_LENGTH}
        onChange={(event) => setNote(event.target.value)}
        error={noteError}
      />
      <div className="flex flex-wrap gap-3">
        <Button onClick={() => decide(LIFECYCLE_ACTIONS.APPROVE)} disabled={pending !== null}>
          <Check aria-hidden className="size-4" />
          {pending === LIFECYCLE_ACTIONS.APPROVE ? 'Đang duyệt…' : 'Duyệt câu'}
        </Button>
        <Button
          variant="secondary"
          onClick={() => decide(LIFECYCLE_ACTIONS.REJECT)}
          disabled={pending !== null}
        >
          <Undo2 aria-hidden className="size-4" />
          {pending === LIFECYCLE_ACTIONS.REJECT ? 'Đang trả lại…' : 'Trả lại cho tác giả'}
        </Button>
      </div>
      {errorMessage ? <FormAlert tone="error">{errorMessage}</FormAlert> : null}
    </section>
  );
}
