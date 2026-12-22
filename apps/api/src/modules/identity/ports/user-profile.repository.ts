export const USER_PROFILE_REPOSITORY = Symbol('USER_PROFILE_REPOSITORY');

export interface UserProfileRepository {
  /** Returns false when the user does not exist (or is soft-deleted). */
  updateDisplayName(userId: string, displayName: string): Promise<boolean>;
}
