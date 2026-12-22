import type { SessionUser } from '@educational-arena/shared';
import type { UserAccount } from './ports/user-auth.repository.js';

export type AccessGrants = {
  rolePermissionCodes: string[][];
  directPermissionCodes: string[];
};

/** Effective permissions = union of every role's permissions and direct user grants. */
export function collectPermissionCodes(grants: AccessGrants): string[] {
  return [...new Set([...grants.rolePermissionCodes.flat(), ...grants.directPermissionCodes])];
}

export function toSessionUser(account: UserAccount): SessionUser {
  return {
    id: account.id,
    email: account.email,
    displayName: account.displayName,
    organizationId: account.organizationId,
    roles: account.roleCodes,
    permissions: account.permissionCodes,
  };
}
