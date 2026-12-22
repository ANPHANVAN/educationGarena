import type { StandardSchemaValidationPipeOptions } from '@nestjs/common';
import { AppError, ERROR_CODES, type ValidationErrorDetails } from '@educational-arena/shared';

type SchemaIssues = Parameters<
  NonNullable<StandardSchemaValidationPipeOptions['exceptionFactory']>
>[0];

function toFieldPath(issue: SchemaIssues[number]): string {
  return (issue.path ?? [])
    .map((segment) => String(typeof segment === 'object' ? segment.key : segment))
    .join('.');
}

/** Keeps the first message per field so forms can render one error under each input. */
export function toValidationError(issues: SchemaIssues): AppError {
  const fieldErrors: Record<string, string> = {};
  for (const issue of issues) {
    const fieldPath = toFieldPath(issue);
    fieldErrors[fieldPath] ??= issue.message;
  }
  return toFieldValidationError(fieldErrors);
}

/** Same 400 body as schema validation, for rules a service checks (e.g. topic belongs to subject). */
export function toFieldValidationError(fieldErrors: Record<string, string>): AppError {
  const details: ValidationErrorDetails = { fieldErrors };
  return new AppError(ERROR_CODES.VALIDATION, 'Dữ liệu không hợp lệ', 400, details);
}
