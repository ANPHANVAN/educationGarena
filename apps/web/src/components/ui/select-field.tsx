import { useId, type ReactNode, type Ref, type SelectHTMLAttributes } from 'react';

type SelectFieldProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  error?: string;
  hint?: string;
  ref?: Ref<HTMLSelectElement>;
  children: ReactNode;
};

export function SelectField({
  label,
  error,
  hint,
  id,
  ref,
  className = '',
  children,
  ...selectProps
}: SelectFieldProps) {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  const messageId = `${selectId}-message`;
  const message = error ?? hint;

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={selectId} className="text-sm font-medium text-ink-muted">
        {label}
      </label>
      <select
        id={selectId}
        ref={ref}
        aria-invalid={error ? true : undefined}
        aria-describedby={message ? messageId : undefined}
        className={`min-h-11 rounded-md border bg-surface px-3 text-base text-ink ${
          error ? 'border-pen' : 'border-line-strong'
        } ${className}`}
        {...selectProps}
      >
        {children}
      </select>
      {message ? (
        <p id={messageId} className={`text-xs ${error ? 'text-pen' : 'text-ink-subtle'}`}>
          {message}
        </p>
      ) : null}
    </div>
  );
}
