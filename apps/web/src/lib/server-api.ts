import 'server-only';
import { cookies } from 'next/headers';
import { apiFetch, type ApiRequest } from './api';

/** Server Components: forward the browser's cookies so the API sees the session. */
export async function serverApiFetch<T>(path: string, request: ApiRequest = {}): Promise<T> {
  const cookieHeader = (await cookies()).toString();
  return apiFetch<T>(path, {
    ...request,
    cache: 'no-store',
    headers: { ...request.headers, Cookie: cookieHeader },
  });
}
