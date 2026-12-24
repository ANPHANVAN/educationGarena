import { describe, expect, it, vi } from 'vitest';
import { AppError, AUDIT_ACTIONS, ERROR_CODES, PERMISSIONS } from '@educational-arena/shared';
import type { ClockPort } from '#platform/clock/clock.port.js';
import type { TransactionPort } from '#platform/database/transaction.port.js';
import type { AuditEntry, AuditPort } from '#modules/audit/ports/audit.port.js';
import type { AccessActor } from './identity-access.service.js';
import type { RoleAccessRepository } from './ports/role-access.repository.js';
import { RoleAccessService } from './role-access.service.js';
import type { UserSessionSyncService } from './user-session-sync.service.js';

const now = new Date('2026-12-22T12:00:00.000Z');

const systemAdmin: AccessActor = { userId: 'admin-1', permissionCodes: [PERMISSIONS.ADMIN_ALL] };
const centerAdmin: AccessActor = {
  userId: 'center-admin-1',
  permissionCodes: [PERMISSIONS.USER_ROLE_GRANT],
};

function harness(overrides: Partial<RoleAccessRepository> = {}) {
  const audits: AuditEntry[] = [];
  const roles: RoleAccessRepository = {
    async findRoleIdByCode(code) {
      return ['teacher', 'admin'].includes(code) ? `role-${code}` : null;
    },
    async findPermissionIdByCode(code) {
      return ['exam.lock', 'admin.all'].includes(code) ? `perm-${code}` : null;
    },
    async grantRolePermission() {
      return 'created';
    },
    async revokeRolePermission() {
      return 'removed';
    },
    async listUserIdsByRoleId() {
      return ['teacher-1', 'teacher-2'];
    },
    ...overrides,
  };
  const audit: AuditPort = {
    async record(entry) {
      audits.push(entry);
    },
  };
  let isInsideTransaction = false;
  const tx: TransactionPort = {
    run: async (work) => {
      isInsideTransaction = true;
      try {
        return await work();
      } finally {
        isInsideTransaction = false;
      }
    },
  };
  const clock: ClockPort = { now: () => now };
  const refreshedInsideTransaction: boolean[] = [];
  const refreshSessionsOf = vi.fn<UserSessionSyncService['refreshSessionsOf']>(async () => {
    refreshedInsideTransaction.push(isInsideTransaction);
    return null;
  });
  const sessionSync = { refreshSessionsOf } as unknown as UserSessionSyncService;
  return {
    audits,
    refreshSessionsOf,
    refreshedInsideTransaction,
    service: new RoleAccessService(roles, audit, tx, clock, sessionSync),
  };
}

describe('RoleAccessService', () => {
  it('audits a grant on the role and refreshes every holder after commit', async () => {
    const { service, audits, refreshSessionsOf, refreshedInsideTransaction } = harness();

    await service.grantRolePermission({
      actor: systemAdmin,
      roleCode: 'teacher',
      permissionCode: 'exam.lock',
      requestId: 'req-1',
    });

    expect(audits).toEqual([
      {
        occurredAt: now,
        actorUserId: 'admin-1',
        actionCode: AUDIT_ACTIONS.IDENTITY_ROLE_PERMISSION_GRANT,
        entityType: 'role',
        entityId: 'role-teacher',
        before: null,
        after: { roleCode: 'teacher', permissionCode: 'exam.lock' },
        requestId: 'req-1',
      },
    ]);
    expect(refreshSessionsOf.mock.calls).toEqual([['teacher-1'], ['teacher-2']]);
    expect(refreshedInsideTransaction).toEqual([false, false]);
  });

  it('audits a revoke with the removed value in `before`', async () => {
    const { service, audits } = harness();

    await service.revokeRolePermission({
      actor: systemAdmin,
      roleCode: 'teacher',
      permissionCode: 'exam.lock',
    });

    expect(audits[0]).toMatchObject({
      actionCode: AUDIT_ACTIONS.IDENTITY_ROLE_PERMISSION_REVOKE,
      before: { roleCode: 'teacher', permissionCode: 'exam.lock' },
      after: null,
    });
  });

  it('neither audits nor touches sessions when nothing changed', async () => {
    const { service, audits, refreshSessionsOf } = harness({
      async grantRolePermission() {
        return 'exists';
      },
    });

    await service.grantRolePermission({
      actor: systemAdmin,
      roleCode: 'teacher',
      permissionCode: 'exam.lock',
    });

    expect(audits).toEqual([]);
    expect(refreshSessionsOf).not.toHaveBeenCalled();
  });

  it('forbids editing a role without admin.all', async () => {
    const { service, audits } = harness();

    await expect(
      service.grantRolePermission({
        actor: centerAdmin,
        roleCode: 'teacher',
        permissionCode: 'exam.lock',
      }),
    ).rejects.toMatchObject({
      code: ERROR_CODES.AUTH_FORBIDDEN,
      status: 403,
    } satisfies Partial<AppError>);
    expect(audits).toEqual([]);
  });

  it('keeps admin.all on the admin role', async () => {
    const { service, audits } = harness();

    await expect(
      service.revokeRolePermission({
        actor: systemAdmin,
        roleCode: 'admin',
        permissionCode: 'admin.all',
      }),
    ).rejects.toMatchObject({ code: ERROR_CODES.CONFLICT } satisfies Partial<AppError>);
    expect(audits).toEqual([]);
  });

  it('rejects an unknown role or permission', async () => {
    const { service } = harness();

    await expect(
      service.grantRolePermission({
        actor: systemAdmin,
        roleCode: 'ghost',
        permissionCode: 'exam.lock',
      }),
    ).rejects.toMatchObject({ code: ERROR_CODES.NOT_FOUND } satisfies Partial<AppError>);
    await expect(
      service.grantRolePermission({
        actor: systemAdmin,
        roleCode: 'teacher',
        permissionCode: 'ghost.code',
      }),
    ).rejects.toMatchObject({ code: ERROR_CODES.NOT_FOUND } satisfies Partial<AppError>);
  });
});
