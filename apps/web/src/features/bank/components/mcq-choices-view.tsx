import { CircleCheck } from 'lucide-react';
import type { McqContent } from '@educational-arena/shared';
import { MathText } from '@/components/math-text';

export function McqChoicesView({ choices }: { choices: McqContent['choices'] }) {
  return (
    <ol className="flex flex-col gap-2">
      {choices.map((choice) => (
        <li
          key={choice.label}
          className={`flex items-start gap-3 rounded-md border px-3 py-2 ${
            choice.isCorrect ? 'border-correct bg-correct-subtle' : 'border-line'
          }`}
        >
          <span className="font-semibold text-ink">{choice.label}.</span>
          <span className="flex-1 text-ink">
            <MathText text={choice.content} />
          </span>
          {choice.isCorrect ? (
            <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-correct">
              <CircleCheck aria-hidden className="size-4" />
              Đáp án đúng
            </span>
          ) : null}
        </li>
      ))}
    </ol>
  );
}
