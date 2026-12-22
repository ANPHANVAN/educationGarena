import type { LoginInput, RegisterInput, SessionUser } from '@educational-arena/shared';
import { apiFetch } from '@/lib/api';

type SessionResponse = { user: SessionUser };

export function login(input: LoginInput): Promise<SessionResponse> {
  return apiFetch('/auth/login', { method: 'POST', json: input });
}

export function register(input: RegisterInput): Promise<SessionResponse> {
  return apiFetch('/auth/register', { method: 'POST', json: input });
}

export function logout(): Promise<{ ok: true }> {
  return apiFetch('/auth/logout', { method: 'POST' });
}
