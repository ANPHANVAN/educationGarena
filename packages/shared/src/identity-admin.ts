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

export const ADMIN_USER_PAGE_SIZE = 20;

const optionalTextSchema = z
  .string()
  .trim()
  .max(100)
  .optional()
  .transform((text) => text || undefined);

export const adminUserListQuerySchema = z.object({
  q: optionalTextSchema,
  roleCode: optionalTextSchema,
  page: z.coerce.number().int().min(1).max(10_000).default(1),
});
export type AdminUserListQuery = z.infer<typeof adminUserListQuerySchema>;

export const USER_STATUSES = { ACTIVE: 'active', DISABLED: 'disabled' } as const;
export type UserStatus = (typeof USER_STATUSES)[keyof typeof USER_STATUSES];

export type AdminUserSummary = {
  id: string;
  email: string;
  displayName: string;
  status: UserStatus;
  roleCodes: string[];
  createdAt: string;
};

export type AdminUserPage = {
  items: AdminUserSummary[];
  page: number;
  pageSize: number;
  total: number;
};

export type AdminUserDetail = AdminUserSummary & {
  directPermissionCodes: string[];
  effectivePermissionCodes: string[];
};

export type AdminRole = {
  code: string;
  name: string;
  permissionCodes: string[];
  userCount: number;
};

export type AdminPermission = {
  code: string;
  roleCodes: string[];
  directUserCount: number;
};
