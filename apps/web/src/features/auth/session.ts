import 'server-only';
import { cache } from 'react';
import { redirect } from 'next/navigation';
import { ERROR_CODES, type SessionUser } from '@educational-arena/shared';
import { ApiError } from '@/lib/api';
import { serverApiFetch } from '@/lib/server-api';

/** Deduplicated per request: layout header and page share one `/auth/me` call. */
export const findCurrentUser = cache(async (): Promise<SessionUser | null> => {
  try {
    const { user } = await serverApiFetch<{ user: SessionUser }>('/auth/me');
    return user;
  } catch (error) {
    if (error instanceof ApiError && error.code === ERROR_CODES.AUTH_UNAUTHORIZED) return null;
    throw error;
  }
});

/** Use inside a Suspense boundary: reads request cookies. */
export async function requireCurrentUser(): Promise<SessionUser> {
  const user = await findCurrentUser();
  if (!user) redirect('/login');
  return user;
}
