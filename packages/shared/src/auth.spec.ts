import { describe, expect, it } from 'vitest';
import { loginSchema, registerSchema } from './auth.js';

const validRegistration = {
  email: '  Student@Demo.Local ',
  password: 'password123',
  displayName: '  Nguyễn Văn A ',
  acceptTerms: true,
};

describe('registerSchema', () => {
  it('normalizes email and display name', () => {
    expect(registerSchema.parse(validRegistration)).toEqual({
      email: 'student@demo.local',
      password: 'password123',
      displayName: 'Nguyễn Văn A',
      acceptTerms: true,
    });
  });

  it('requires accepting the terms', () => {
    const result = registerSchema.safeParse({ ...validRegistration, acceptTerms: false });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.path).toEqual(['acceptTerms']);
  });

  it('rejects a short password and a blank display name', () => {
    const result = registerSchema.safeParse({
      ...validRegistration,
      password: 'short',
      displayName: '   ',
    });
    expect(result.error?.issues.map((issue) => issue.path[0])).toEqual([
      'password',
      'displayName',
    ]);
  });
});

describe('loginSchema', () => {
  it('rejects a malformed email', () => {
    expect(loginSchema.safeParse({ email: 'not-an-email', password: 'x' }).success).toBe(false);
  });
});
