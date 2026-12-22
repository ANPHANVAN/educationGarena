import { CircleCheck, CircleX } from 'lucide-react';
import { TRUE_FALSE_IDEA_LABELS, type TrueFalseContent } from '@educational-arena/shared';
import { MathText } from '@/components/math-text';

export function TrueFalseIdeasView({ ideas }: { ideas: TrueFalseContent['ideas'] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-left">
        <thead>
          <tr className="border-b border-line-strong text-xs font-medium text-ink-subtle">
            <th scope="col" className="w-10 py-2 pr-3">
              Ý
            </th>
            <th scope="col" className="py-2 pr-3">
              Mệnh đề
            </th>
            <th scope="col" className="w-24 py-2">
              Đáp án
            </th>
          </tr>
        </thead>
        <tbody>
          {ideas.map((idea, index) => (
            <tr key={TRUE_FALSE_IDEA_LABELS[index]} className="border-b border-line align-top">
              <th scope="row" className="py-3 pr-3 font-semibold text-ink">
                {TRUE_FALSE_IDEA_LABELS[index]})
              </th>
              <td className="py-3 pr-3 text-ink">
                <MathText text={idea.stemIdea} />
                {idea.explanation ? (
                  <p className="mt-1 text-sm text-ink-muted">
                    <MathText text={idea.explanation} />
                  </p>
                ) : null}
              </td>
              <td className="py-3">
                {idea.correctTf ? (
                  <span className="inline-flex items-center gap-1 text-sm font-medium text-correct">
                    <CircleCheck aria-hidden className="size-4" />
                    Đúng
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-sm font-medium text-pen">
                    <CircleX aria-hidden className="size-4" />
                    Sai
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
