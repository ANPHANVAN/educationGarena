import { Inject, Injectable } from '@nestjs/common';
import type { SessionUser } from '@educational-arena/shared';
import { USER_AUTH_REPOSITORY, type UserAuthRepository } from './ports/user-auth.repository.js';
import { SessionService } from './session.service.js';
import { toSessionUser } from './session-user.js';

/**
 * Sessions hold a snapshot of roles/permissions; after a change we rewrite every live
 * session of that user instead of forcing a re-login. Call after the DB transaction commits.
 */
@Injectable()
export class UserSessionSyncService {
  constructor(
    @Inject(USER_AUTH_REPOSITORY) private readonly users: UserAuthRepository,
    private readonly sessions: SessionService,
  ) {}

  async refreshSessionsOf(userId: string): Promise<SessionUser | null> {
    const account = await this.users.findAccountById(userId);
    if (!account) {
      await this.sessions.destroyAllForUser(userId);
      return null;
    }
    const user = toSessionUser(account);
    await this.sessions.replaceUser(user);
    return user;
  }
}
