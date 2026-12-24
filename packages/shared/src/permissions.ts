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

export type PermissionInfo = { label: string; description: string; groupLabel: string };

/** Display text for permission codes; the `permissions` table only stores the code. */
export const PERMISSION_CATALOG: Record<PermissionCode, PermissionInfo> = {
  [PERMISSIONS.BANK_READ]: {
    label: 'Xem ngân hàng câu',
    description: 'Tìm và xem câu hỏi được phép dùng.',
    groupLabel: 'Ngân hàng câu',
  },
  [PERMISSIONS.BANK_WRITE]: {
    label: 'Soạn câu hỏi',
    description: 'Tạo, sửa câu hỏi và ngữ liệu của mình.',
    groupLabel: 'Ngân hàng câu',
  },
  [PERMISSIONS.BANK_REVIEW]: {
    label: 'Duyệt câu hệ thống',
    description: 'Duyệt hoặc từ chối câu nộp vào bank hệ thống.',
    groupLabel: 'Ngân hàng câu',
  },
  [PERMISSIONS.EXAM_CREATE]: {
    label: 'Tạo đề',
    description: 'Dựng ma trận hoặc chọn tay, sinh đề và lưu đặc tả.',
    groupLabel: 'Đề thi',
  },
  [PERMISSIONS.EXAM_LOCK]: {
    label: 'Khóa đề',
    description: 'Validate và khóa đề thành phiên bản cố định.',
    groupLabel: 'Đề thi',
  },
  [PERMISSIONS.DELIVERY_MANAGE]: {
    label: 'Giao đề',
    description: 'Cấu hình giao, tạo link và mở kỳ thi.',
    groupLabel: 'Giao đề và lớp',
  },
  [PERMISSIONS.CLASS_MANAGE]: {
    label: 'Quản lý lớp',
    description: 'Tạo lớp, mời và quản lý học sinh.',
    groupLabel: 'Giao đề và lớp',
  },
  [PERMISSIONS.TAXONOMY_READ]: {
    label: 'Xem danh mục',
    description: 'Đọc môn, chủ đề, mức tư duy, dạng thức.',
    groupLabel: 'Master data',
  },
  [PERMISSIONS.TAXONOMY_WRITE]: {
    label: 'Sửa danh mục',
    description: 'Thêm, sửa môn, chủ đề và các danh mục nội dung.',
    groupLabel: 'Master data',
  },
  [PERMISSIONS.SETTINGS_WRITE]: {
    label: 'Sửa cấu hình',
    description: 'Đổi cờ vận hành và cấu hình chung.',
    groupLabel: 'Hệ thống',
  },
  [PERMISSIONS.USER_ROLE_GRANT]: {
    label: 'Phân quyền người dùng',
    description: 'Xem người dùng, gán hoặc thu vai trò và quyền trực tiếp.',
    groupLabel: 'Hệ thống',
  },
  [PERMISSIONS.ADMIN_ALL]: {
    label: 'Quản trị toàn quyền',
    description: 'Cấp quyền quản trị và sửa quyền của vai trò.',
    groupLabel: 'Hệ thống',
  },
};

export function findPermissionInfo(code: string): PermissionInfo | null {
  return (PERMISSION_CATALOG as Record<string, PermissionInfo>)[code] ?? null;
}

const PRIVILEGED_ROLE_CODES: readonly string[] = [ROLE_CODES.ADMIN];
const PRIVILEGED_PERMISSION_CODES: readonly string[] = [PERMISSIONS.ADMIN_ALL];

/** Granting or revoking these needs `admin.all`, even for holders of `user.role.grant`. */
export function isPrivilegedRole(roleCode: string): boolean {
  return PRIVILEGED_ROLE_CODES.includes(roleCode);
}

export function isPrivilegedPermission(permissionCode: string): boolean {
  return PRIVILEGED_PERMISSION_CODES.includes(permissionCode);
}

/** `admin` keeps `admin.all` so the system always has a role able to manage access. */
export function isPinnedRolePermission(roleCode: string, permissionCode: string): boolean {
  return roleCode === ROLE_CODES.ADMIN && permissionCode === PERMISSIONS.ADMIN_ALL;
}
