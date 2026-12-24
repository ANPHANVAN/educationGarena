'use client';

import { useId } from 'react';
import { useRouter } from 'next/navigation';

export type PageSizeOption = { pageSize: number; href: string };

type PageSizeSelectProps = { pageSize: number; options: PageSizeOption[] };

export function PageSizeSelect({ pageSize, options }: PageSizeSelectProps) {
  const router = useRouter();
  const selectId = useId();

  return (
    <div className="flex items-center gap-2">
      <label htmlFor={selectId} className="text-sm text-ink-muted">
        Mỗi trang
      </label>
      <select
        id={selectId}
        value={pageSize}
        onChange={(event) => {
          const selected = options.find((option) => option.pageSize === Number(event.target.value));
          if (selected) router.push(selected.href);
        }}
        className="min-h-11 rounded-md border border-line-strong bg-surface px-3 text-base tabular-nums text-ink"
      >
        {options.map((option) => (
          <option key={option.pageSize} value={option.pageSize}>
            {option.pageSize}
          </option>
        ))}
      </select>
    </div>
  );
}
