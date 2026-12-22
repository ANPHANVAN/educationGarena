export const USER_IDENTITY_REPOSITORY = Symbol('USER_IDENTITY_REPOSITORY');

export type ExternalIdentity = { provider: string; subject: string };
export type LinkIdentityResult = 'created' | 'exists';

/** `user_identities`: one row per (provider, subject) an account can sign in with. */
export interface UserIdentityRepository {
  findUserId(identity: ExternalIdentity): Promise<string | null>;
  link(userId: string, identity: ExternalIdentity): Promise<LinkIdentityResult>;
}
