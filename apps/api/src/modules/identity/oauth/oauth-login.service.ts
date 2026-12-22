import { Inject, Injectable } from '@nestjs/common';
import {
  AppError,
  AUDIT_ACTIONS,
  ERROR_CODES,
  OAUTH_LOGIN_ERRORS,
  type PendingOAuthSignup,
} from '@educational-arena/shared';
import { CLOCK_PORT, type ClockPort } from '#platform/clock/clock.port.js';
import { TRANSACTION_PORT, type TransactionPort } from '#platform/database/transaction.port.js';
import { AUDIT_PORT, type AuditPort } from '#modules/audit/ports/audit.port.js';
import { AuthService, type AuthenticatedSession } from '../auth/auth.service.js';
import {
  PENDING_OAUTH_SIGNUP_STORE,
  type PendingOAuthSignupStore,
} from '../ports/pending-oauth-signup.store.js';
import {
  USER_AUTH_REPOSITORY,
  type UserAccount,
  type UserAuthRepository,
} from '../ports/user-auth.repository.js';
import {
  USER_IDENTITY_REPOSITORY,
  type UserIdentityRepository,
} from '../ports/user-identity.repository.js';
import { SelfSignupRegistrar } from '../registration/self-signup.registrar.js';
import { OAuthLoginError, type OAuthProfile } from './oauth-profile.js';

export const PENDING_SIGNUP_TTL_SECONDS = 15 * 60;

export type OAuthSignInOutcome =
  | { status: 'signed_in'; session: AuthenticatedSession }
  | { status: 'signup_pending'; pendingSignupId: string };

export function signupExpired(): AppError {
  return new AppError(
    ERROR_CODES.AUTH_OAUTH_SIGNUP_EXPIRED,
    'Phiên đăng ký đã hết hạn. Đăng nhập bằng Google lại.',
    400,
  );
}

/**
 * Maps a verified provider profile to an account. Provider-agnostic: each Passport
 * strategy only turns its profile into an `OAuthProfile`.
 */
@Injectable()
export class OAuthLoginService {
  constructor(
    @Inject(USER_IDENTITY_REPOSITORY) private readonly identities: UserIdentityRepository,
    @Inject(USER_AUTH_REPOSITORY) private readonly users: UserAuthRepository,
    @Inject(PENDING_OAUTH_SIGNUP_STORE) private readonly pendingSignups: PendingOAuthSignupStore,
    @Inject(AUDIT_PORT) private readonly audit: AuditPort,
    @Inject(TRANSACTION_PORT) private readonly tx: TransactionPort,
    @Inject(CLOCK_PORT) private readonly clock: ClockPort,
    private readonly registrar: SelfSignupRegistrar,
    private readonly auth: AuthService,
  ) {}

  async signIn(profile: OAuthProfile): Promise<OAuthSignInOutcome> {
    const linkedUserId = await this.identities.findUserId(profile);
    if (linkedUserId) {
      const account = await this.users.findAccountById(linkedUserId);
      if (!account) throw new OAuthLoginError(OAUTH_LOGIN_ERRORS.FAILED);
      return this.signedIn(account);
    }

    if (!profile.emailVerified) throw new OAuthLoginError(OAUTH_LOGIN_ERRORS.EMAIL_UNVERIFIED);

    const existing = await this.users.findByEmailForLogin(profile.email);
    if (existing) {
      const { passwordHash: _, ...account } = existing;
      await this.tx.run(() => this.linkIdentity(account.id, profile));
      return this.signedIn(account);
    }

    const pendingSignupId = await this.pendingSignups.save(profile, PENDING_SIGNUP_TTL_SECONDS);
    return { status: 'signup_pending', pendingSignupId };
  }

  async findPendingSignup(pendingSignupId: string): Promise<PendingOAuthSignup> {
    const profile = await this.pendingSignups.find(pendingSignupId);
    if (!profile) throw signupExpired();
    return { provider: profile.provider, email: profile.email, displayName: profile.displayName };
  }

  /** Called once the person accepted ToS/Privacy on the consent screen. */
  async completeSignup(pendingSignupId: string): Promise<AuthenticatedSession> {
    const profile = await this.pendingSignups.take(pendingSignupId);
    if (!profile) throw signupExpired();

    const account = await this.tx.run(async () => {
      const created = await this.registrar.createAccount({
        email: profile.email,
        displayName: profile.displayName,
        passwordHash: null,
        provider: profile.provider,
      });
      await this.linkIdentity(created.id, profile);
      return created;
    });
    return this.auth.startSession(account);
  }

  private async signedIn(account: UserAccount): Promise<OAuthSignInOutcome> {
    return { status: 'signed_in', session: await this.auth.startSession(account) };
  }

  private async linkIdentity(userId: string, profile: OAuthProfile): Promise<void> {
    const result = await this.identities.link(userId, profile);
    if (result === 'exists') return;
    await this.audit.record({
      occurredAt: this.clock.now(),
      actorUserId: userId,
      actionCode: AUDIT_ACTIONS.IDENTITY_IDENTITY_LINK,
      entityType: 'user',
      entityId: userId,
      before: null,
      after: { provider: profile.provider },
    });
  }
}
