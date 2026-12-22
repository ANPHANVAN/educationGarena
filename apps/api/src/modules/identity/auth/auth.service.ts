import { Inject, Injectable } from '@nestjs/common';
import * as argon2 from 'argon2';
import {
  AppError,
  AUDIT_ACTIONS,
  CONSENT_DOCUMENTS,
  ERROR_CODES,
  ROLE_CODES,
  type LoginInput,
  type RegisterInput,
  type SessionUser,
} from '@educational-arena/shared';
import { CLOCK_PORT, type ClockPort } from '#platform/clock/clock.port.js';
import { TRANSACTION_PORT, type TransactionPort } from '#platform/database/transaction.port.js';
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
import { SessionService } from '../session.service.js';
import { toSessionUser } from '../session-user.js';

export const SELF_SIGNUP_ROLE = ROLE_CODES.STUDENT;

export type AuthenticatedSession = { sessionId: string; user: SessionUser };

function invalidCredentials(): AppError {
  return new AppError(ERROR_CODES.AUTH_INVALID_CREDENTIALS, 'Invalid credentials', 401);
}

@Injectable()
export class AuthService {
  constructor(
    @Inject(USER_AUTH_REPOSITORY) private readonly users: UserAuthRepository,
    @Inject(USER_ACCESS_REPOSITORY) private readonly access: UserAccessRepository,
    @Inject(AUDIT_PORT) private readonly audit: AuditPort,
    @Inject(TRANSACTION_PORT) private readonly tx: TransactionPort,
    @Inject(CLOCK_PORT) private readonly clock: ClockPort,
    private readonly sessions: SessionService,
  ) {}

  async login(input: LoginInput): Promise<AuthenticatedSession> {
    const account = await this.findAccountWithValidPassword(input);
    return this.startSession(account);
  }

  async register(input: RegisterInput): Promise<AuthenticatedSession> {
    const passwordHash = await argon2.hash(input.password);
    const account = await this.tx.run(() => this.createSelfSignupAccount(input, passwordHash));
    return this.startSession(account);
  }

  async me(sessionId: string | undefined): Promise<SessionUser | null> {
    if (!sessionId) return null;
    return this.sessions.get(sessionId);
  }

  async logout(sessionId: string | undefined): Promise<void> {
    if (!sessionId) return;
    await this.sessions.destroy(sessionId);
  }

  private async startSession(account: UserAccount): Promise<AuthenticatedSession> {
    const user = toSessionUser(account);
    const sessionId = await this.sessions.create(user);
    return { sessionId, user };
  }

  private async findAccountWithValidPassword(input: LoginInput): Promise<UserAccount> {
    const credentials = await this.users.findByEmailForLogin(input.email);
    if (!credentials?.passwordHash) throw invalidCredentials();

    const isPasswordValid = await argon2.verify(credentials.passwordHash, input.password);
    if (!isPasswordValid) throw invalidCredentials();

    const { passwordHash: _, ...account } = credentials;
    return account;
  }

  private async createSelfSignupAccount(
    input: RegisterInput,
    passwordHash: string,
  ): Promise<UserAccount> {
    const created = await this.users.createUser({
      email: input.email,
      displayName: input.displayName,
      passwordHash,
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
      after: { provider: 'password', roleCode: SELF_SIGNUP_ROLE },
    });
    return this.getAccount(created.userId);
  }

  private async grantSelfSignupRole(userId: string): Promise<void> {
    const roleId = await this.access.findRoleIdByCode(SELF_SIGNUP_ROLE);
    if (!roleId) {
      throw new AppError(ERROR_CODES.INTERNAL, `Role ${SELF_SIGNUP_ROLE} is not seeded`, 500);
    }
    await this.access.grantRole(userId, roleId);
  }

  private async getAccount(userId: string): Promise<UserAccount> {
    const account = await this.users.findAccountById(userId);
    if (!account) throw new AppError(ERROR_CODES.NOT_FOUND, 'User not found', 404);
    return account;
  }
}
