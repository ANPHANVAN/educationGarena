import type { ReactNode } from 'react';
import { CircleAlert, CircleCheck } from 'lucide-react';

type FormAlertProps = { tone: 'error' | 'success'; children: ReactNode };

export function FormAlert({ tone, children }: FormAlertProps) {
  const isError = tone === 'error';
  const Icon = isError ? CircleAlert : CircleCheck;
  return (
    <div
      role={isError ? 'alert' : 'status'}
      className={`flex items-start gap-2 rounded-md px-3 py-2 text-sm ${
        isError ? 'bg-pen-subtle text-pen' : 'bg-correct-subtle text-correct'
      }`}
    >
      <Icon aria-hidden className="mt-0.5 size-4 shrink-0" />
      <div>{children}</div>
    </div>
  );
}
