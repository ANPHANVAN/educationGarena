import {
  ERROR_CODES,
  type ApiErrorBody,
  type ErrorCode,
  type ValidationErrorDetails,
} from '@educational-arena/shared';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api/v1';

export class ApiError extends Error {
  readonly code: ErrorCode;
  readonly status: number;
  readonly fieldErrors: Record<string, string>;

  constructor(body: ApiErrorBody) {
    super(body.message);
    this.name = 'ApiError';
    this.code = body.code;
    this.status = body.statusCode;
    this.fieldErrors =
      body.code === ERROR_CODES.VALIDATION
        ? ((body.details as ValidationErrorDetails | undefined)?.fieldErrors ?? {})
        : {};
  }
}

async function toApiError(response: Response): Promise<ApiError> {
  try {
    return new ApiError((await response.json()) as ApiErrorBody);
  } catch {
    return new ApiError({
      statusCode: response.status,
      code: ERROR_CODES.INTERNAL,
      message: `Request failed: ${response.status}`,
      path: response.url,
      timestamp: new Date().toISOString(),
    });
  }
}

export type ApiRequest = Omit<RequestInit, 'body' | 'headers'> & {
  json?: unknown;
  headers?: Record<string, string>;
};

export async function apiFetch<T>(path: string, request: ApiRequest = {}): Promise<T> {
  const { json, headers, ...init } = request;
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: json === undefined ? undefined : JSON.stringify(json),
  });

  if (!response.ok) throw await toApiError(response);
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

/** Multipart upload; the browser sets the multipart Content-Type with its boundary. */
export async function apiUpload<T>(path: string, formData: FormData): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    method: 'POST',
    credentials: 'include',
    body: formData,
  });
  if (!response.ok) throw await toApiError(response);
  return (await response.json()) as T;
}

/** Browser-side redirect target (e.g. OAuth start), not for fetch. */
export function apiUrl(path: string): string {
  return `${API_URL}${path}`;
}
