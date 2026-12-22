import { Inject, Injectable } from '@nestjs/common';
import * as argon2 from 'argon2';
import {
  AppError,
  ERROR_CODES,
  type LoginInput,
  type RegisterInput,
  type SessionUser,
} from '@educational-arena/shared';
import { TRANSACTION_PORT, type TransactionPort } from '#platform/database/transaction.port.js';
import {
  USER_AUTH_REPOSITORY,
  type UserAccount,
  type UserAuthRepository,
} from '../ports/user-auth.repository.js';
import { SelfSignupRegistrar } from '../registration/self-signup.registrar.js';
import { SessionService } from '../session.service.js';
import { toSessionUser } from '../session-user.js';

export type AuthenticatedSession = { sessionId: string; user: SessionUser };

function invalidCredentials(): AppError {
  return new AppError(ERROR_CODES.AUTH_INVALID_CREDENTIALS, 'Invalid credentials', 401);
}

@Injectable()
export class AuthService {
  constructor(
    @Inject(USER_AUTH_REPOSITORY) private readonly users: UserAuthRepository,
    @Inject(TRANSACTION_PORT) private readonly tx: TransactionPort,
    private readonly registrar: SelfSignupRegistrar,
    private readonly sessions: SessionService,
  ) {}

  async login(input: LoginInput): Promise<AuthenticatedSession> {
    const account = await this.findAccountWithValidPassword(input);
    return this.startSession(account);
  }

  async register(input: RegisterInput): Promise<AuthenticatedSession> {
    const passwordHash = await argon2.hash(input.password);
    const account = await this.tx.run(() =>
      this.registrar.createAccount({
        email: input.email,
        displayName: input.displayName,
        passwordHash,
        provider: 'password',
      }),
    );
    return this.startSession(account);
  }

  /** Starts a session for an account that has already been authenticated. */
  async startSession(account: UserAccount): Promise<AuthenticatedSession> {
    const user = toSessionUser(account);
    const sessionId = await this.sessions.create(user);
    return { sessionId, user };
  }

  async logout(sessionId: string | undefined): Promise<void> {
    if (!sessionId) return;
    await this.sessions.destroy(sessionId);
  }

  private async findAccountWithValidPassword(input: LoginInput): Promise<UserAccount> {
    const credentials = await this.users.findByEmailForLogin(input.email);
    if (!credentials?.passwordHash) throw invalidCredentials();

    const isPasswordValid = await argon2.verify(credentials.passwordHash, input.password);
    if (!isPasswordValid) throw invalidCredentials();

    const { passwordHash: _, ...account } = credentials;
    return account;
  }
}
