import { useId, type InputHTMLAttributes, type Ref } from 'react';

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
  hint?: string;
  ref?: Ref<HTMLInputElement>;
};

export function TextField({ label, error, hint, id, ref, className = '', ...inputProps }: TextFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const messageId = `${inputId}-message`;
  const message = error ?? hint;

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={inputId} className="text-sm font-medium text-ink-muted">
        {label}
      </label>
      <input
        id={inputId}
        ref={ref}
        aria-invalid={error ? true : undefined}
        aria-describedby={message ? messageId : undefined}
        className={`min-h-11 rounded-md border bg-surface px-3 text-base text-ink ${
          error ? 'border-pen' : 'border-line-strong'
        } ${className}`}
        {...inputProps}
      />
      {message ? (
        <p id={messageId} className={`text-xs ${error ? 'text-pen' : 'text-ink-subtle'}`}>
          {message}
        </p>
      ) : null}
    </div>
  );
}
