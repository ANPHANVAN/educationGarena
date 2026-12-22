import { Inject, Injectable } from '@nestjs/common';
import * as argon2 from 'argon2';
import {
  AppError,
  ERROR_CODES,
  type LoginInput,
  type SessionUser,
} from '@educational-arena/shared';
import {
  USER_AUTH_REPOSITORY,
  type UserAccount,
  type UserAuthRepository,
} from '../ports/user-auth.repository.js';
import { SessionService } from '../session.service.js';
import { toSessionUser } from '../session-user.js';

function invalidCredentials(): AppError {
  return new AppError(ERROR_CODES.AUTH_INVALID_CREDENTIALS, 'Invalid credentials', 401);
}

@Injectable()
export class AuthService {
  constructor(
    @Inject(USER_AUTH_REPOSITORY) private readonly users: UserAuthRepository,
    private readonly sessions: SessionService,
  ) {}

  async login(input: LoginInput): Promise<{ sessionId: string; user: SessionUser }> {
    const account = await this.findAccountWithValidPassword(input);
    const user = toSessionUser(account);
    const sessionId = await this.sessions.create(user);
    return { sessionId, user };
  }

  async me(sessionId: string | undefined): Promise<SessionUser | null> {
    if (!sessionId) return null;
    return this.sessions.get(sessionId);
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
