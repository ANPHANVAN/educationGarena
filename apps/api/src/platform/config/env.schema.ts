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
