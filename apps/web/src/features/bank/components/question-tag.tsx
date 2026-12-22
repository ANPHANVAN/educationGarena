import type { ReactNode } from 'react';

export type QuestionTagTone = 'neutral' | 'primary' | 'correct' | 'flag' | 'pen';

const toneClassName: Record<QuestionTagTone, string> = {
  neutral: 'border-line bg-sunken text-ink-muted',
  primary: 'border-primary bg-primary-subtle text-primary',
  correct: 'border-correct bg-correct-subtle text-correct',
  flag: 'border-flag bg-flag-subtle text-flag-text',
  pen: 'border-pen bg-pen-subtle text-pen',
};

/** Compact metadata label (format, level, status…); always text, never colour alone. */
export function QuestionTag({ tone = 'neutral', children }: { tone?: QuestionTagTone; children: ReactNode }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium ${toneClassName[tone]}`}
    >
      {children}
    </span>
  );
}
