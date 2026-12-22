export const USER_AUTH_REPOSITORY = Symbol('USER_AUTH_REPOSITORY');

/** Live user with the role/permission codes that make up a session. */
export type UserAccount = {
  id: string;
  email: string;
  displayName: string;
  roleCodes: string[];
  permissionCodes: string[];
};

export type UserCredentials = UserAccount & {
  passwordHash: string | null;
};

export interface UserAuthRepository {
  findByEmailForLogin(email: string): Promise<UserCredentials | null>;
}
