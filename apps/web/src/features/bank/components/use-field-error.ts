'use client';

import { get, useFormState, type FieldValues } from 'react-hook-form';

type FieldErrorLike = { message?: unknown; root?: { message?: unknown } } | undefined;

/**
 * Error message at a dotted path; works on discriminated-union forms where `errors.x` is not typed.
 * Array-level errors (e.g. "exactly one correct choice") live under `<name>.root`.
 */
export function useFieldError<TValues extends FieldValues>(name: string): string | undefined {
  const { errors } = useFormState<TValues>({ name: name as never });
  const fieldError = get(errors, name) as FieldErrorLike;
  const message = fieldError?.message ?? fieldError?.root?.message;
  return typeof message === 'string' ? message : undefined;
}
