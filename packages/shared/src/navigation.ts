import { PERMISSIONS, type PermissionCode } from './permissions.js';

export type AppMenuItem = {
  key: string;
  label: string;
  description: string;
  href: `/app/${string}` | `/system/${string}`;
  requiredPermission: PermissionCode;
};

/**
 * Registry: the single place mapping permission codes to Home hub entries (ADR-04).
 * Add a module's entry here; UI never checks role names.
 */
export const APP_MENU = [
  {
    key: 'bank',
    label: 'Ngân hàng câu hỏi',
    description: 'Nhập, sửa và tìm câu hỏi theo chủ đề, mức độ.',
    href: '/app/bank',
    requiredPermission: PERMISSIONS.BANK_READ,
  },
  {
    key: 'bank-review',
    label: 'Duyệt câu',
    description: 'Duyệt câu giáo viên nộp vào kho hệ thống.',
    href: '/app/bank/review',
    requiredPermission: PERMISSIONS.BANK_REVIEW,
  },
  {
    key: 'exams',
    label: 'Đề thi',
    description: 'Dựng ma trận, sinh đề và khóa đề.',
    href: '/app/exams',
    requiredPermission: PERMISSIONS.EXAM_CREATE,
  },
  {
    key: 'deliveries',
    label: 'Giao bài',
    description: 'Giao đề cho lớp, đặt thời gian mở và đóng.',
    href: '/app/deliveries',
    requiredPermission: PERMISSIONS.DELIVERY_MANAGE,
  },
  {
    key: 'classes',
    label: 'Lớp học',
    description: 'Tạo lớp, mã tham gia và danh sách học sinh.',
    href: '/app/classes',
    requiredPermission: PERMISSIONS.CLASS_MANAGE,
  },
  {
    key: 'master-data',
    label: 'Master data',
    description: 'Người dùng, vai trò, quyền và danh mục hệ thống.',
    href: '/system/master-data',
    requiredPermission: PERMISSIONS.USER_ROLE_GRANT,
  },
  {
    key: 'settings',
    label: 'Cài đặt hệ thống',
    description: 'Cờ vận hành và cấu hình chung.',
    href: '/app/settings',
    requiredPermission: PERMISSIONS.SETTINGS_WRITE,
  },
] as const satisfies readonly AppMenuItem[];

export type AppMenuKey = (typeof APP_MENU)[number]['key'];

export function listMenuItemsFor(permissionCodes: readonly string[]): AppMenuItem[] {
  const granted = new Set(permissionCodes);
  return APP_MENU.filter((item) => granted.has(item.requiredPermission));
}

export function findMenuItem(key: string): AppMenuItem | null {
  return APP_MENU.find((item) => item.key === key) ?? null;
}

export const MASTER_DATA_GROUPS = {
  ACCESS: 'access',
  CATALOG: 'catalog',
} as const;

export type MasterDataGroup = (typeof MASTER_DATA_GROUPS)[keyof typeof MASTER_DATA_GROUPS];

export type MasterDataEntry = {
  key: string;
  group: MasterDataGroup;
  label: string;
  description: string;
  /** `null` while the screen is not built yet; the hub lists it without a link. */
  href: `/system/${string}` | null;
  requiredPermission: PermissionCode;
};

/** Registry: entries of the Master data hub (BA `13` §2.2), filtered by permission like APP_MENU. */
export const MASTER_DATA_ENTRIES = [
  {
    key: 'users',
    group: MASTER_DATA_GROUPS.ACCESS,
    label: 'Người dùng',
    description: 'Danh sách tài khoản, gán vai trò và quyền trực tiếp.',
    href: '/system/users',
    requiredPermission: PERMISSIONS.USER_ROLE_GRANT,
  },
  {
    key: 'roles',
    group: MASTER_DATA_GROUPS.ACCESS,
    label: 'Vai trò',
    description: 'Danh sách vai trò và bộ quyền của từng vai trò.',
    href: '/system/roles',
    requiredPermission: PERMISSIONS.USER_ROLE_GRANT,
  },
  {
    key: 'permissions',
    group: MASTER_DATA_GROUPS.ACCESS,
    label: 'Quyền',
    description: 'Danh mục quyền, vai trò nào đang có quyền nào.',
    href: '/system/permissions',
    requiredPermission: PERMISSIONS.USER_ROLE_GRANT,
  },
  {
    key: 'subjects-topics',
    group: MASTER_DATA_GROUPS.CATALOG,
    label: 'Môn, lớp, chủ đề',
    description: 'Môn học, khối lớp, chủ đề L1 và L2.',
    href: null,
    requiredPermission: PERMISSIONS.TAXONOMY_WRITE,
  },
  {
    key: 'levels-formats',
    group: MASTER_DATA_GROUPS.CATALOG,
    label: 'Mức tư duy, dạng thức',
    description: 'Mức nhận biết đến vận dụng cao, dạng MCQ, Đ/S, trả lời ngắn.',
    href: null,
    requiredPermission: PERMISSIONS.TAXONOMY_WRITE,
  },
  {
    key: 'templates-policies',
    group: MASTER_DATA_GROUPS.CATALOG,
    label: 'Ownership, template kỳ, cách tính điểm',
    description: 'Lớp sở hữu, BlueprintTemplate và ScorePolicy.',
    href: null,
    requiredPermission: PERMISSIONS.TAXONOMY_WRITE,
  },
] as const satisfies readonly MasterDataEntry[];

export function listMasterDataEntriesFor(permissionCodes: readonly string[]): MasterDataEntry[] {
  const granted = new Set(permissionCodes);
  return MASTER_DATA_ENTRIES.filter((entry) => granted.has(entry.requiredPermission));
}
