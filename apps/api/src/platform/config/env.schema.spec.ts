import { describe, expect, it } from 'vitest';
import { envSchema, validateEnv } from './env.schema.js';

const validEnv = {
  NODE_ENV: 'development',
  WEB_ORIGIN: 'http://localhost:3000',
  API_PORT: '3001',
  DATABASE_URL: 'postgresql://arena:arena@localhost:5433/educational_arena',
  REDIS_URL: 'redis://localhost:6379',
  SESSION_COOKIE_NAME: 'ea_session',
  SESSION_TTL_SECONDS: '604800',
  SESSION_SECRET: 'dev-change-me',
};

describe('envSchema', () => {
  it('accepts a complete env and coerces numbers', () => {
    const parsed = envSchema.parse(validEnv);
    expect(parsed.API_PORT).toBe(3001);
    expect(parsed.SESSION_TTL_SECONDS).toBe(604800);
  });

  it('rejects missing DATABASE_URL', () => {
    const { DATABASE_URL: _, ...rest } = validEnv;
    expect(() => validateEnv(rest)).toThrow(/DATABASE_URL/);
  });

  it('rejects missing SESSION_SECRET', () => {
    const { SESSION_SECRET: _, ...rest } = validEnv;
    expect(() => validateEnv(rest)).toThrow(/SESSION_SECRET/);
  });

  it('accepts SMTP credentials set together and treats blanks as unset', () => {
    const withAuth = validateEnv({ ...validEnv, SMTP_USER: 'arena@gmail.com', SMTP_PASS: 'app-pass' });
    expect(withAuth.SMTP_USER).toBe('arena@gmail.com');
    const blank = validateEnv({ ...validEnv, SMTP_USER: '', SMTP_PASS: '  ' });
    expect(blank.SMTP_USER).toBeUndefined();
    expect(blank.SMTP_PASS).toBeUndefined();
  });

  it('rejects SMTP_USER without SMTP_PASS and vice versa', () => {
    expect(() => validateEnv({ ...validEnv, SMTP_USER: 'arena@gmail.com' })).toThrow(/SMTP_PASS/);
    expect(() => validateEnv({ ...validEnv, SMTP_PASS: 'app-pass' })).toThrow(/SMTP_USER/);
  });

  it('leaves S3 off by default and reads path-style as a boolean', () => {
    const parsed = envSchema.parse(validEnv);
    expect(parsed.S3_ENDPOINT).toBeUndefined();
    expect(parsed.S3_FORCE_PATH_STYLE).toBe(true);
    expect(envSchema.parse({ ...validEnv, S3_FORCE_PATH_STYLE: 'false' }).S3_FORCE_PATH_STYLE).toBe(
      false,
    );
  });

  it('rejects invalid NODE_ENV', () => {
    expect(() => validateEnv({ ...validEnv, NODE_ENV: 'staging' })).toThrow(
      /NODE_ENV/,
    );
  });
});
