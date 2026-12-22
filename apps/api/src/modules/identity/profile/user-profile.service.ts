import { Inject, Injectable } from '@nestjs/common';
import {
  AppError,
  ERROR_CODES,
  type SessionUser,
  type UpdateProfileInput,
} from '@educational-arena/shared';
import {
  USER_PROFILE_REPOSITORY,
  type UserProfileRepository,
} from '../ports/user-profile.repository.js';
import { UserSessionSyncService } from '../user-session-sync.service.js';

@Injectable()
export class UserProfileService {
  constructor(
    @Inject(USER_PROFILE_REPOSITORY) private readonly profiles: UserProfileRepository,
    private readonly sessionSync: UserSessionSyncService,
  ) {}

  async updateProfile(userId: string, input: UpdateProfileInput): Promise<SessionUser> {
    const wasUpdated = await this.profiles.updateDisplayName(userId, input.displayName);
    const user = wasUpdated ? await this.sessionSync.refreshSessionsOf(userId) : null;
    if (!user) {
      throw new AppError(ERROR_CODES.NOT_FOUND, 'User not found', 404);
    }
    return user;
  }
}
