/** Permission codes — UI/API guards by code, never by role name (ADR-04). */
export const PERMISSIONS = {
  BANK_READ: 'bank.read',
  BANK_WRITE: 'bank.write',
  EXAM_CREATE: 'exam.create',
  EXAM_LOCK: 'exam.lock',
  DELIVERY_MANAGE: 'delivery.manage',
  TAXONOMY_READ: 'taxonomy.read',
  ADMIN_ALL: 'admin.all',
} as const;

export type PermissionCode = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

export const ROLE_CODES = {
  STUDENT: 'student',
  TEACHER: 'teacher',
  ADMIN: 'admin',
} as const;

export type RoleCode = (typeof ROLE_CODES)[keyof typeof ROLE_CODES];
