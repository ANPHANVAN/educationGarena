import type { SessionUser, UpdateProfileInput } from '@educational-arena/shared';
import { apiFetch } from '@/lib/api';

export function updateProfile(input: UpdateProfileInput): Promise<{ user: SessionUser }> {
  return apiFetch('/me/profile', { method: 'PATCH', json: input });
}
