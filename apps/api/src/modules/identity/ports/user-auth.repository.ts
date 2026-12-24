import type { ConsentDocument } from '@educational-arena/shared';

export const USER_AUTH_REPOSITORY = Symbol('USER_AUTH_REPOSITORY');

/** Live user with the role/permission codes that make up a session. */
export type UserAccount = {
  id: string;
  email: string;
  displayName: string;
  organizationId: string | null;
  roleCodes: string[];
  permissionCodes: string[];
};

export type UserCredentials = UserAccount & {
  passwordHash: string | null;
};

export type NewUser = {
  email: string;
  displayName: string;
  passwordHash: string | null;
};

export type CreateUserResult =
  | { status: 'created'; userId: string }
  | { status: 'email_taken' };

export interface UserAuthRepository {
  findByEmailForLogin(email: string): Promise<UserCredentials | null>;
  findAccountById(userId: string): Promise<UserAccount | null>;
  /** Live-email uniqueness is a partial unique index; a clash maps to `email_taken`. */
  createUser(user: NewUser): Promise<CreateUserResult>;
  recordConsents(
    userId: string,
    documents: readonly ConsentDocument[],
    acceptedAt: Date,
  ): Promise<void>;
  /** Returns false when the user no longer exists (or is soft-deleted). */
  updatePasswordHash(userId: string, passwordHash: string): Promise<boolean>;
}
