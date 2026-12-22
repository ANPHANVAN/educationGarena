import { useId, type ReactNode, type Ref, type TextareaHTMLAttributes } from 'react';

type TextareaFieldProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string;
  error?: string;
  hint?: ReactNode;
  ref?: Ref<HTMLTextAreaElement>;
};

export function TextareaField({
  label,
  error,
  hint,
  id,
  ref,
  rows = 3,
  className = '',
  ...textareaProps
}: TextareaFieldProps) {
  const generatedId = useId();
  const textareaId = id ?? generatedId;
  const messageId = `${textareaId}-message`;
  const message = error ?? hint;

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={textareaId} className="text-sm font-medium text-ink-muted">
        {label}
      </label>
      <textarea
        id={textareaId}
        ref={ref}
        rows={rows}
        aria-invalid={error ? true : undefined}
        aria-describedby={message ? messageId : undefined}
        className={`min-h-11 rounded-md border bg-surface px-3 py-2 text-base text-ink ${
          error ? 'border-pen' : 'border-line-strong'
        } ${className}`}
        {...textareaProps}
      />
      {message ? (
        <p id={messageId} className={`text-xs ${error ? 'text-pen' : 'text-ink-subtle'}`}>
          {message}
        </p>
      ) : null}
    </div>
  );
}
