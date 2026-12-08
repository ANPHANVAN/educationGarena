/** Permission codes — UI/API guards by code, never by role name (ADR-04). */
export const PERMISSIONS = {
  BANK_READ: 'bank.read',
  BANK_WRITE: 'bank.write',
  BANK_REVIEW: 'bank.review',
  EXAM_CREATE: 'exam.create',
  EXAM_LOCK: 'exam.lock',
  DELIVERY_MANAGE: 'delivery.manage',
  CLASS_MANAGE: 'class.manage',
  TAXONOMY_READ: 'taxonomy.read',
  TAXONOMY_WRITE: 'taxonomy.write',
  SETTINGS_WRITE: 'settings.write',
  USER_ROLE_GRANT: 'user.role.grant',
  ADMIN_ALL: 'admin.all',
} as const;

export type PermissionCode = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

export const ROLE_CODES = {
  STUDENT: 'student',
  TEACHER: 'teacher',
  CENTER_ADMIN: 'center_admin',
  CONTENT_ADMIN: 'content_admin',
  ADMIN: 'admin',
} as const;

export type RoleCode = (typeof ROLE_CODES)[keyof typeof ROLE_CODES];
