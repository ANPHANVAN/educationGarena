import { describe, expect, it } from 'vitest';
import { ERROR_CODES, registerSchema } from '@educational-arena/shared';
import { toValidationError } from './validation-error.js';

describe('toValidationError', () => {
  it('maps schema issues to a 400 VALIDATION error keyed by field', async () => {
    const result = await registerSchema['~standard'].validate({
      email: 'bad',
      password: 'short',
      displayName: 'A',
      acceptTerms: false,
    });
    if (!result.issues) throw new Error('expected issues');

    const error = toValidationError(result.issues);

    expect(error).toMatchObject({ code: ERROR_CODES.VALIDATION, status: 400 });
    expect(Object.keys((error.details as { fieldErrors: object }).fieldErrors)).toEqual([
      'email',
      'password',
      'acceptTerms',
    ]);
  });
});
