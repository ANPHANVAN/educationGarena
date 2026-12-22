import type { ShortAnswerContent } from '@educational-arena/shared';
import { ANSWER_TYPE_LABELS } from '../labels';

export function ShortAnswerView({ content }: { content: ShortAnswerContent }) {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-ink-muted">
        Kiểu đáp án: <span className="font-medium text-ink">{ANSWER_TYPE_LABELS[content.answerType]}</span>
        {' · '}chấm khớp tuyệt đối
      </p>
      <ul className="flex flex-col gap-2">
        {content.acceptedAnswers.map((answer) => (
          <li
            key={answer.value}
            className="flex flex-col gap-1 rounded-md border border-correct bg-correct-subtle px-3 py-2"
          >
            <span className="font-mono text-base font-semibold tabular-nums text-ink">{answer.value}</span>
            {answer.aliases.length > 0 ? (
              <span className="text-sm text-ink-muted">
                Cách viết khác: <span className="font-mono">{answer.aliases.join(', ')}</span>
              </span>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
