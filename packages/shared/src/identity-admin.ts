import { z } from 'zod';
import { displayNameSchema } from './auth.js';
import { PERMISSIONS, ROLE_CODES } from './permissions.js';

export const roleCodeSchema = z.enum(Object.values(ROLE_CODES), { error: 'Role không hợp lệ' });
export const permissionCodeSchema = z.enum(Object.values(PERMISSIONS), {
  error: 'Permission không hợp lệ',
});

export const grantRoleSchema = z.object({ roleCode: roleCodeSchema });
export type GrantRoleBody = z.infer<typeof grantRoleSchema>;

export const grantPermissionSchema = z.object({ permissionCode: permissionCodeSchema });
export type GrantPermissionBody = z.infer<typeof grantPermissionSchema>;

export const updateProfileSchema = z.object({ displayName: displayNameSchema });
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
