import { PERMISSIONS, type PermissionCode } from './permissions.js';

export type AppMenuItem = {
  key: string;
  label: string;
  description: string;
  href: `/app/${string}`;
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
