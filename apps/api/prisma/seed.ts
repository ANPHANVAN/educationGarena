import { Prisma, PrismaClient } from '@prisma/client';
import * as argon2 from 'argon2';
import {
  APP_SETTING_DEFAULTS,
  PERMISSIONS,
  ROLE_CODES,
  type PermissionCode,
  type RoleCode,
} from '@educational-arena/shared';
import { seedDemoBank } from './seed-data/demo-bank.js';
import { MATH_TOPICS } from './seed-data/math-topics.js';

const prisma = new PrismaClient();

const TN_TEMPLATE_CODE = 'TN_THPT_TOAN_2025';

const TF_PCT = { '1': 10, '2': 25, '3': 50, '4': 100 } satisfies Prisma.InputJsonObject;

const ROLE_GRANTS: Record<string, readonly PermissionCode[]> = {
  [ROLE_CODES.TEACHER]: [
    PERMISSIONS.BANK_READ,
    PERMISSIONS.BANK_WRITE,
    PERMISSIONS.EXAM_CREATE,
    PERMISSIONS.EXAM_LOCK,
    PERMISSIONS.DELIVERY_MANAGE,
    PERMISSIONS.CLASS_MANAGE,
    PERMISSIONS.TAXONOMY_READ,
  ],
  // No bank.read until entitlement gating: the bank list exposes answer keys.
  [ROLE_CODES.STUDENT]: [PERMISSIONS.EXAM_CREATE, PERMISSIONS.TAXONOMY_READ],
  [ROLE_CODES.CENTER_ADMIN]: [
    PERMISSIONS.CLASS_MANAGE,
    PERMISSIONS.DELIVERY_MANAGE,
    PERMISSIONS.USER_ROLE_GRANT,
  ],
  [ROLE_CODES.CONTENT_ADMIN]: [
    PERMISSIONS.BANK_READ,
    PERMISSIONS.BANK_WRITE,
    PERMISSIONS.BANK_REVIEW,
    PERMISSIONS.TAXONOMY_READ,
    PERMISSIONS.TAXONOMY_WRITE,
  ],
};

async function replaceRolePermissions(roleId: string, permissionIds: string[]) {
  await prisma.rolePermission.deleteMany({ where: { roleId } });
  if (permissionIds.length === 0) return;
  await prisma.rolePermission.createMany({
    data: permissionIds.map((permissionId) => ({ roleId, permissionId })),
  });
}

async function seedMathTopics(subjectId: string) {
  const idByCode = new Map<string, string>();
  const ordered = [
    ...MATH_TOPICS.filter((topic) => topic.depth === 1),
    ...MATH_TOPICS.filter((topic) => topic.depth === 2),
  ];

  for (const topic of ordered) {
    const parentId = topic.parentCode ? idByCode.get(topic.parentCode) : undefined;
    if (topic.parentCode && !parentId) {
      throw new Error(`Missing parent topic ${topic.parentCode} for ${topic.code}`);
    }

    const row = await prisma.topic.upsert({
      where: { subjectId_code: { subjectId, code: topic.code } },
      update: {
        name: topic.name,
        depth: topic.depth,
        parentId: parentId ?? null,
        elective: topic.elective ?? false,
        curriculumCode: 'GDPT2018',
      },
      create: {
        subjectId,
        code: topic.code,
        name: topic.name,
        depth: topic.depth,
        parentId: parentId ?? null,
        elective: topic.elective ?? false,
        curriculumCode: 'GDPT2018',
      },
    });
    idByCode.set(topic.code, row.id);
  }
}

async function seedTnMathFrame(subjectId: string) {
  const sections = [
    {
      position: 1,
      title: 'Phần I',
      itemFormatCode: 'MCQ_SINGLE',
      scoringMode: 'per_item' as const,
      totalScore: '3.00',
      itemCount: 12,
      tfPct: undefined,
    },
    {
      position: 2,
      title: 'Phần II',
      itemFormatCode: 'TRUE_FALSE_GROUP',
      scoringMode: 'tf_pct' as const,
      totalScore: '4.00',
      itemCount: 4,
      tfPct: TF_PCT,
    },
    {
      position: 3,
      title: 'Phần III',
      itemFormatCode: 'SHORT_ANSWER',
      scoringMode: 'per_item' as const,
      totalScore: '3.00',
      itemCount: 6,
      tfPct: undefined,
    },
  ];

  const existing = await prisma.blueprintTemplate.findUnique({
    where: { code: TN_TEMPLATE_CODE },
  });

  const frame = existing
    ? await prisma.examFrame.update({
        where: { id: existing.defaultFrameId },
        data: {
          name: 'TN THPT Toán 2025',
          subjectId,
          isSystem: true,
        },
      })
    : await prisma.examFrame.create({
        data: {
          name: 'TN THPT Toán 2025',
          subjectId,
          isSystem: true,
        },
      });

  for (const section of sections) {
    await prisma.examFrameSection.upsert({
      where: { frameId_position: { frameId: frame.id, position: section.position } },
      update: {
        title: section.title,
        itemFormatCode: section.itemFormatCode,
        scoringMode: section.scoringMode,
        totalScore: section.totalScore,
        itemCount: section.itemCount,
        tfPct: section.tfPct ?? Prisma.DbNull,
        allowReorder: true,
      },
      create: {
        frameId: frame.id,
        position: section.position,
        title: section.title,
        itemFormatCode: section.itemFormatCode,
        scoringMode: section.scoringMode,
        totalScore: section.totalScore,
        itemCount: section.itemCount,
        tfPct: section.tfPct ?? Prisma.DbNull,
        allowReorder: true,
      },
    });
  }

  await prisma.blueprintTemplate.upsert({
    where: { code: TN_TEMPLATE_CODE },
    update: {
      name: 'TN THPT Toán 2025',
      defaultFrameId: frame.id,
      subjectId,
    },
    create: {
      code: TN_TEMPLATE_CODE,
      name: 'TN THPT Toán 2025',
      defaultFrameId: frame.id,
      subjectId,
    },
  });
}

async function main() {
  for (const [key, value] of Object.entries(APP_SETTING_DEFAULTS)) {
    await prisma.appSetting.upsert({
      where: { key },
      update: {},
      create: { key, value },
    });
  }

  const permissionCodes = Object.values(PERMISSIONS);
  for (const code of permissionCodes) {
    await prisma.permission.upsert({
      where: { code },
      update: {},
      create: { code },
    });
  }

  const roles = [
    { code: ROLE_CODES.ADMIN, name: 'Quản trị hệ thống' },
    { code: ROLE_CODES.TEACHER, name: 'Giáo viên' },
    { code: ROLE_CODES.STUDENT, name: 'Học sinh' },
    { code: ROLE_CODES.CENTER_ADMIN, name: 'Quản trị trung tâm' },
    { code: ROLE_CODES.CONTENT_ADMIN, name: 'Quản trị nội dung' },
  ] as const;

  for (const role of roles) {
    await prisma.role.upsert({
      where: { code: role.code },
      update: { name: role.name },
      create: role,
    });
  }

  const allPermissions = await prisma.permission.findMany();
  const permissionId = (code: string) => {
    const found = allPermissions.find((permission) => permission.code === code);
    if (!found) throw new Error(`Missing permission ${code}`);
    return found.id;
  };

  const admin = await prisma.role.findUniqueOrThrow({ where: { code: ROLE_CODES.ADMIN } });
  await replaceRolePermissions(
    admin.id,
    allPermissions.map((permission) => permission.id),
  );

  for (const [roleCode, grants] of Object.entries(ROLE_GRANTS)) {
    const role = await prisma.role.findUniqueOrThrow({ where: { code: roleCode } });
    await replaceRolePermissions(
      role.id,
      grants.map((code) => permissionId(code)),
    );
  }

  const lookups = [
    {
      rows: [
        { code: '10', name: 'Lớp 10', sortOrder: 10 },
        { code: '11', name: 'Lớp 11', sortOrder: 11 },
        { code: '12', name: 'Lớp 12', sortOrder: 12 },
      ],
      upsert: (row: { code: string; name: string; sortOrder: number }) =>
        prisma.gradeLevel.upsert({
          where: { code: row.code },
          update: { name: row.name, sortOrder: row.sortOrder },
          create: row,
        }),
    },
  ] as const;

  for (const row of lookups[0].rows) {
    await lookups[0].upsert(row);
  }

  const levels = [
    { code: 'NB', name: 'Nhận biết', sortOrder: 1 },
    { code: 'TH', name: 'Thông hiểu', sortOrder: 2 },
    { code: 'VD', name: 'Vận dụng', sortOrder: 3 },
    { code: 'VDC', name: 'Vận dụng cao', sortOrder: 4 },
  ];
  for (const row of levels) {
    await prisma.cognitiveLevel.upsert({
      where: { code: row.code },
      update: { name: row.name, sortOrder: row.sortOrder },
      create: row,
    });
  }

  const formats = [
    { code: 'MCQ_SINGLE', name: 'Trắc nghiệm một đáp án' },
    { code: 'TRUE_FALSE_GROUP', name: 'Đúng/Sai (4 ý)' },
    { code: 'SHORT_ANSWER', name: 'Trả lời ngắn' },
  ];
  for (const row of formats) {
    await prisma.itemFormat.upsert({
      where: { code: row.code },
      update: { name: row.name },
      create: row,
    });
  }

  const layers = [
    { code: 'personal', name: 'Cá nhân' },
    { code: 'center', name: 'Trung tâm' },
    { code: 'system', name: 'Hệ thống' },
    { code: 'secret', name: 'Bí mật' },
  ];
  for (const row of layers) {
    await prisma.ownershipLayer.upsert({
      where: { code: row.code },
      update: { name: row.name },
      create: row,
    });
  }

  const competencies = [
    { code: 'TD', name: 'Tư duy và lập luận' },
    { code: 'GQ', name: 'Giải quyết vấn đề' },
    { code: 'MH', name: 'Mô hình hóa' },
  ];
  for (const row of competencies) {
    await prisma.competency.upsert({
      where: { code: row.code },
      update: { name: row.name },
      create: row,
    });
  }

  await prisma.subscriptionPlan.upsert({
    where: { code: 'free' },
    update: {
      name: 'Free',
      featureFlags: { 'solution.view': false },
    },
    create: {
      code: 'free',
      name: 'Free',
      featureFlags: { 'solution.view': false },
    },
  });

  const passwordHash = await argon2.hash('password123');
  const teacherId = await seedDemoUser('teacher@demo.local', 'GV Demo', ROLE_CODES.TEACHER, passwordHash);
  await seedDemoUser('admin@demo.local', 'Admin Demo', ROLE_CODES.ADMIN, passwordHash);
  const reviewerId = await seedDemoUser('reviewer@demo.local', 'Người duyệt Demo', ROLE_CODES.CONTENT_ADMIN, passwordHash);

  const math = await prisma.subject.upsert({
    where: { code: 'MATH' },
    update: { name: 'Toán' },
    create: { code: 'MATH', name: 'Toán' },
  });

  await seedMathTopics(math.id);
  await seedTnMathFrame(math.id);
  const demoQuestionCount = await seedDemoBank(prisma, {
    subjectId: math.id,
    authorId: teacherId,
    reviewerId,
  });

  console.log(
    `Seed OK: teacher@demo.local + admin@demo.local + reviewer@demo.local / password123, MATH topics, TN_THPT_TOAN_2025, plan free, ${demoQuestionCount} demo questions`,
  );
}

async function seedDemoUser(
  email: string,
  displayName: string,
  roleCode: RoleCode,
  passwordHash: string,
): Promise<string> {
  const role = await prisma.role.findUniqueOrThrow({ where: { code: roleCode } });
  const existing = await prisma.user.findFirst({ where: { email, deletedAt: null } });
  const user = existing
    ? await prisma.user.update({ where: { id: existing.id }, data: { displayName, passwordHash } })
    : await prisma.user.create({ data: { email, displayName, passwordHash } });
  await prisma.userRole.upsert({
    where: { userId_roleId: { userId: user.id, roleId: role.id } },
    update: {},
    create: { userId: user.id, roleId: role.id },
  });
  return user.id;
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
