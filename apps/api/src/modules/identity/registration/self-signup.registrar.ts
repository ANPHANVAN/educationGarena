import { Inject, Injectable } from '@nestjs/common';
import {
  AppError,
  AUDIT_ACTIONS,
  CONSENT_DOCUMENTS,
  ERROR_CODES,
  ROLE_CODES,
} from '@educational-arena/shared';
import { CLOCK_PORT, type ClockPort } from '#platform/clock/clock.port.js';
import { AUDIT_PORT, type AuditPort } from '#modules/audit/ports/audit.port.js';
import {
  USER_ACCESS_REPOSITORY,
  type UserAccessRepository,
} from '../ports/user-access.repository.js';
import {
  USER_AUTH_REPOSITORY,
  type UserAccount,
  type UserAuthRepository,
} from '../ports/user-auth.repository.js';

export const SELF_SIGNUP_ROLE = ROLE_CODES.STUDENT;

export type SelfSignup = {
  email: string;
  displayName: string;
  /** null for accounts that only sign in through an OAuth provider. */
  passwordHash: string | null;
  provider: string;
};

/**
 * Creates a self-registered account: user + default role + ToS/Privacy consent + audit.
 * Call inside `tx.run`; the caller has already collected consent.
 */
@Injectable()
export class SelfSignupRegistrar {
  constructor(
    @Inject(USER_AUTH_REPOSITORY) private readonly users: UserAuthRepository,
    @Inject(USER_ACCESS_REPOSITORY) private readonly access: UserAccessRepository,
    @Inject(AUDIT_PORT) private readonly audit: AuditPort,
    @Inject(CLOCK_PORT) private readonly clock: ClockPort,
  ) {}

  async createAccount(signup: SelfSignup): Promise<UserAccount> {
    const created = await this.users.createUser({
      email: signup.email,
      displayName: signup.displayName,
      passwordHash: signup.passwordHash,
    });
    if (created.status === 'email_taken') {
      throw new AppError(ERROR_CODES.AUTH_EMAIL_TAKEN, 'Email này đã có tài khoản', 409);
    }

    const now = this.clock.now();
    await this.grantSelfSignupRole(created.userId);
    await this.users.recordConsents(created.userId, Object.values(CONSENT_DOCUMENTS), now);
    await this.audit.record({
      occurredAt: now,
      actorUserId: created.userId,
      actionCode: AUDIT_ACTIONS.IDENTITY_USER_REGISTER,
      entityType: 'user',
      entityId: created.userId,
      before: null,
      after: { provider: signup.provider, roleCode: SELF_SIGNUP_ROLE },
    });

    const account = await this.users.findAccountById(created.userId);
    if (!account) throw new AppError(ERROR_CODES.NOT_FOUND, 'User not found', 404);
    return account;
  }

  private async grantSelfSignupRole(userId: string): Promise<void> {
    const roleId = await this.access.findRoleIdByCode(SELF_SIGNUP_ROLE);
    if (!roleId) {
      throw new AppError(ERROR_CODES.INTERNAL, `Role ${SELF_SIGNUP_ROLE} is not seeded`, 500);
    }
    await this.access.grantRole(userId, roleId);
  }
}
