import { z } from 'zod';

const optionalString = z
  .string()
  .trim()
  .optional()
  .transform((value) => (value ? value : undefined));

export const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    WEB_ORIGIN: z.string().min(1).default('http://localhost:3000'),
    API_PORT: z.coerce.number().int().positive().default(3001),
    DATABASE_URL: z.string().min(1),
    REDIS_URL: z.string().min(1),
    SESSION_COOKIE_NAME: z.string().min(1).default('ea_session'),
    SESSION_TTL_SECONDS: z.coerce.number().int().positive().default(60 * 60 * 24 * 7),
    SESSION_SECRET: z.string().min(1),
    /** Unset → mail is only logged (ConsoleMailAdapter). Dev: Mailpit on localhost:1025. */
    SMTP_HOST: optionalString,
    SMTP_PORT: z.coerce.number().int().positive().default(1025),
    /** Both unset → no SMTP AUTH (Mailpit). Gmail: the address + a 16-char App Password. */
    SMTP_USER: optionalString,
    SMTP_PASS: optionalString,
    MAIL_FROM: z.string().min(1).default('Educational Arena <noreply@educational-arena.local>'),
    PASSWORD_RESET_TTL_SECONDS: z.coerce.number().int().positive().default(30 * 60),
    /** Both unset → "Đăng nhập bằng Google" answers with an "unavailable" notice. */
    GOOGLE_CLIENT_ID: optionalString,
    GOOGLE_CLIENT_SECRET: optionalString,
    GOOGLE_CALLBACK_URL: z
      .string()
      .min(1)
      .default('http://localhost:3001/api/v1/auth/google/callback'),
    /** Unset → files are only logged (LoggingStorageAdapter). Dev: MinIO on localhost:9000. */
    S3_ENDPOINT: optionalString,
    S3_REGION: z.string().min(1).default('us-east-1'),
    S3_ACCESS_KEY: optionalString,
    S3_SECRET_KEY: optionalString,
    S3_BUCKET: z.string().min(1).default('educational-arena'),
    /** MinIO needs path-style URLs (`host/bucket/key`). */
    S3_FORCE_PATH_STYLE: z
      .enum(['true', 'false'])
      .default('true')
      .transform((value) => value === 'true'),
  })
  .superRefine((env, ctx) => {
    if (Boolean(env.SMTP_USER) !== Boolean(env.SMTP_PASS)) {
      ctx.addIssue({
        code: 'custom',
        path: [env.SMTP_USER ? 'SMTP_PASS' : 'SMTP_USER'],
        message: 'SMTP_USER and SMTP_PASS must be set together',
      });
    }
  });

export type EnvConfig = z.infer<typeof envSchema>;

export function validateEnv(env: Record<string, unknown>): EnvConfig {
  const parsed = envSchema.safeParse(env);
  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `${issue.path.join('.') || '(root)'}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid environment configuration: ${details}`);
  }
  return parsed.data;
}
