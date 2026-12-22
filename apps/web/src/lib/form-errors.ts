import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';
import { ApiError } from './api';

/** Puts API VALIDATION field errors under their inputs; returns true when any were applied. */
export function applyApiFieldErrors<TValues extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<TValues>,
): boolean {
  if (!(error instanceof ApiError)) return false;
  const entries = Object.entries(error.fieldErrors);
  for (const [fieldPath, message] of entries) {
    setError(fieldPath as Path<TValues>, { message });
  }
  return entries.length > 0;
}
