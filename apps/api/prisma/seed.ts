import { PrismaClient } from '@prisma/client';
import * as argon2 from 'argon2';
import {
  APP_SETTING_DEFAULTS,
  PERMISSIONS,
  ROLE_CODES,
} from '@educational-arena/shared';

const prisma = new PrismaClient();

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
    { code: ROLE_CODES.ADMIN, name: 'Admin' },
    { code: ROLE_CODES.TEACHER, name: 'Teacher' },
    { code: ROLE_CODES.STUDENT, name: 'Student' },
  ] as const;

  for (const role of roles) {
    await prisma.role.upsert({
      where: { code: role.code },
      update: { name: role.name },
      create: role,
    });
  }

  const allPermissions = await prisma.permission.findMany();
  const admin = await prisma.role.findUniqueOrThrow({ where: { code: ROLE_CODES.ADMIN } });
  const teacher = await prisma.role.findUniqueOrThrow({ where: { code: ROLE_CODES.TEACHER } });
  const student = await prisma.role.findUniqueOrThrow({ where: { code: ROLE_CODES.STUDENT } });

  for (const permission of allPermissions) {
    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: { roleId: admin.id, permissionId: permission.id },
      },
      update: {},
      create: { roleId: admin.id, permissionId: permission.id },
    });
  }

  const teacherPermCodes = [
    PERMISSIONS.BANK_READ,
    PERMISSIONS.BANK_WRITE,
    PERMISSIONS.EXAM_CREATE,
    PERMISSIONS.EXAM_LOCK,
    PERMISSIONS.DELIVERY_MANAGE,
    PERMISSIONS.TAXONOMY_READ,
  ];
  for (const code of teacherPermCodes) {
    const permission = allPermissions.find((p) => p.code === code);
    if (!permission) continue;
    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: { roleId: teacher.id, permissionId: permission.id },
      },
      update: {},
      create: { roleId: teacher.id, permissionId: permission.id },
    });
  }

  const studentPerm = allPermissions.find((p) => p.code === PERMISSIONS.TAXONOMY_READ);
  if (studentPerm) {
    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: { roleId: student.id, permissionId: studentPerm.id },
      },
      update: {},
      create: { roleId: student.id, permissionId: studentPerm.id },
    });
  }

  const passwordHash = await argon2.hash('password123');
  const demoTeacher = await prisma.user.upsert({
    where: { email: 'teacher@demo.local' },
    update: {
      displayName: 'GV Demo',
      passwordHash,
    },
    create: {
      email: 'teacher@demo.local',
      displayName: 'GV Demo',
      passwordHash,
    },
  });

  await prisma.userRole.upsert({
    where: {
      userId_roleId: { userId: demoTeacher.id, roleId: teacher.id },
    },
    update: {},
    create: { userId: demoTeacher.id, roleId: teacher.id },
  });

  const math = await prisma.subject.upsert({
    where: { code: 'MATH' },
    update: { name: 'Toán' },
    create: { code: 'MATH', name: 'Toán' },
  });

  const algebra = await prisma.topic.upsert({
    where: { subjectId_code: { subjectId: math.id, code: 'ALG' } },
    update: { name: 'Đại số', depth: 1 },
    create: {
      subjectId: math.id,
      code: 'ALG',
      name: 'Đại số',
      depth: 1,
    },
  });

  await prisma.topic.upsert({
    where: { subjectId_code: { subjectId: math.id, code: 'ALG_EQ' } },
    update: { name: 'Phương trình', depth: 2, parentId: algebra.id },
    create: {
      subjectId: math.id,
      parentId: algebra.id,
      code: 'ALG_EQ',
      name: 'Phương trình',
      depth: 2,
    },
  });

  const geometry = await prisma.topic.upsert({
    where: { subjectId_code: { subjectId: math.id, code: 'GEO' } },
    update: { name: 'Hình học', depth: 1 },
    create: {
      subjectId: math.id,
      code: 'GEO',
      name: 'Hình học',
      depth: 1,
    },
  });

  await prisma.topic.upsert({
    where: { subjectId_code: { subjectId: math.id, code: 'GEO_TRI' } },
    update: { name: 'Tam giác', depth: 2, parentId: geometry.id },
    create: {
      subjectId: math.id,
      parentId: geometry.id,
      code: 'GEO_TRI',
      name: 'Tam giác',
      depth: 2,
    },
  });

  console.log('Seed OK: teacher@demo.local / password123 + MATH topics');
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
