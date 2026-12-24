'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { TriangleAlert } from 'lucide-react';
import { useWatch } from 'react-hook-form';
import type { QuestionDuplicate } from '@educational-arena/shared';
import { MathText } from '@/components/math-text';
import { findDuplicateQuestions } from '../api';

const CHECK_DELAY_MS = 600;

/** Warns, never blocks, when a readable question already has the same stem. */
export function StemDuplicateWarning({ questionId }: { questionId?: string }) {
  const stem = useWatch({ name: 'stem' }) as string | undefined;
  const [duplicates, setDuplicates] = useState<QuestionDuplicate[]>([]);

  useEffect(() => {
    const trimmedStem = stem?.trim() ?? '';
    let isCurrent = true;
    const timer = setTimeout(() => {
      if (!trimmedStem) {
        setDuplicates([]);
        return;
      }
      findDuplicateQuestions(trimmedStem, questionId).then(
        (found) => {
          if (isCurrent) setDuplicates(found.items);
        },
        () => {
          if (isCurrent) setDuplicates([]);
        },
      );
    }, CHECK_DELAY_MS);
    return () => {
      isCurrent = false;
      clearTimeout(timer);
    };
  }, [stem, questionId]);

  if (duplicates.length === 0) return null;

  return (
    <div
      role="status"
      className="flex flex-col gap-1 rounded-md bg-flag-subtle px-3 py-2 text-sm text-flag-text"
    >
      <p className="flex items-center gap-2 font-medium">
        <TriangleAlert aria-hidden className="size-4 shrink-0" />
        Đề bài giống {duplicates.length} câu đã có. Vẫn lưu được nếu bạn chủ ý.
      </p>
      <ul className="flex flex-col">
        {duplicates.map((duplicate) => (
          <li key={duplicate.id}>
            <Link
              href={`/app/bank/${duplicate.id}`}
              target="_blank"
              className="inline-flex min-h-11 items-center underline"
            >
              <span className="line-clamp-1">
                <MathText text={duplicate.stem} />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
