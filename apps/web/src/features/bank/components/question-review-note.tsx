import type { QuestionReview, QuestionStatus } from '@educational-arena/shared';

const dateFormatter = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short' });

type QuestionReviewNoteProps = { review: QuestionReview | null; status: QuestionStatus };

/** Last review decision; a returned draft shows the note as something to fix. */
export function QuestionReviewNote({ review, status }: QuestionReviewNoteProps) {
  if (!review) return null;
  const isReturned = status === 'draft';
  const reviewer = review.reviewerName ?? 'Người duyệt';

  return (
    <section
      className={`flex flex-col gap-1 rounded-lg border p-4 sm:p-6 ${
        isReturned ? 'border-pen bg-pen-subtle' : 'border-line bg-surface'
      }`}
    >
      <h2 className="text-lg font-semibold">
        {isReturned ? 'Câu bị trả lại để sửa' : 'Lần duyệt gần nhất'}
      </h2>
      <p className="text-sm text-ink-muted">
        {reviewer} · {dateFormatter.format(new Date(review.reviewedAt))}
      </p>
      {review.note ? <p className="whitespace-pre-line text-ink">{review.note}</p> : null}
    </section>
  );
}
