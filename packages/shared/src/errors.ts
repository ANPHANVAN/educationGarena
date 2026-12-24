export const ERROR_CODES = {
  INTERNAL: 'INTERNAL',
  VALIDATION: 'VALIDATION',
  AUTH_INVALID_CREDENTIALS: 'AUTH_INVALID_CREDENTIALS',
  AUTH_EMAIL_TAKEN: 'AUTH_EMAIL_TAKEN',
  AUTH_RESET_TOKEN_INVALID: 'AUTH_RESET_TOKEN_INVALID',
  AUTH_OAUTH_SIGNUP_EXPIRED: 'AUTH_OAUTH_SIGNUP_EXPIRED',
  AUTH_UNAUTHORIZED: 'AUTH_UNAUTHORIZED',
  AUTH_FORBIDDEN: 'AUTH_FORBIDDEN',
  NOT_FOUND: 'NOT_FOUND',
  CONFLICT: 'CONFLICT',
  SETTINGS_NOT_FOUND: 'SETTINGS_NOT_FOUND',
  BANK_INVALID_TRANSITION: 'BANK_INVALID_TRANSITION',
} as const;

export type ErrorCode = (typeof ERROR_CODES)[keyof typeof ERROR_CODES];

/** `details` of a VALIDATION error: first message per dotted field path. */
export type ValidationErrorDetails = {
  fieldErrors: Record<string, string>;
};

/** JSON body of every non-2xx API response. */
export type ApiErrorBody = {
  statusCode: number;
  code: ErrorCode;
  message: string;
  details?: unknown;
  path: string;
  timestamp: string;
};

export class AppError extends Error {
  readonly code: ErrorCode;
  readonly status: number;
  readonly details?: unknown;

  constructor(
    code: ErrorCode,
    message: string,
    status = 400,
    details?: unknown,
  ) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.status = status;
    this.details = details;
  }
}
