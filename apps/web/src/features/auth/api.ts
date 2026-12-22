import type {
  CompleteOAuthSignupInput,
  ForgotPasswordInput,
  LoginInput,
  RegisterInput,
  ResetPasswordInput,
  SessionUser,
} from '@educational-arena/shared';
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

export function requestPasswordReset(input: ForgotPasswordInput): Promise<{ ok: true }> {
  return apiFetch('/auth/password/forgot', { method: 'POST', json: input });
}

export function resetPassword(input: ResetPasswordInput): Promise<{ ok: true }> {
  return apiFetch('/auth/password/reset', { method: 'POST', json: input });
}

export function completeOAuthSignup(input: CompleteOAuthSignupInput): Promise<SessionResponse> {
  return apiFetch('/auth/oauth/complete', { method: 'POST', json: input });
}
