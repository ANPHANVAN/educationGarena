import { describe, expect, it, vi } from 'vitest';
import { AppError, AUDIT_ACTIONS, ERROR_CODES, PERMISSIONS } from '@educational-arena/shared';
import type { ClockPort } from '#platform/clock/clock.port.js';
import type { TransactionPort } from '#platform/database/transaction.port.js';
import type { AuditEntry, AuditPort } from '#modules/audit/ports/audit.port.js';
import type { UserAccessRepository } from './ports/user-access.repository.js';
import type { UserSessionSyncService } from './user-session-sync.service.js';
import { IdentityAccessService, SYSTEM_ACTOR, type AccessActor } from './identity-access.service.js';

const now = new Date('2026-12-07T12:00:00.000Z');

const centerAdmin: AccessActor = {
  userId: 'center-admin-1',
  permissionCodes: [PERMISSIONS.USER_ROLE_GRANT],
};

function harness(overrides: Partial<UserAccessRepository> = {}) {
  const audits: AuditEntry[] = [];
  const access: UserAccessRepository = {
    async findUserById(id) {
      return id === 'missing' ? null : { id };
    },
    async findRoleIdByCode(code) {
      return ['teacher', 'admin'].includes(code) ? `role-${code}` : null;
    },
    async findPermissionIdByCode(code) {
      return code === 'exam.create' ? 'perm-exam' : null;
    },
    async grantRole() {
      return 'created';
    },
    async revokeRole() {
      return 'removed';
    },
    async grantPermission() {
      return 'created';
    },
    async revokePermission() {
      return 'removed';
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
    service: new IdentityAccessService(access, audit, tx, clock, sessionSync),
  };
}

describe('IdentityAccessService', () => {
  it('audits a role grant and refreshes the user sessions after commit', async () => {
    const { service, audits, refreshSessionsOf, refreshedInsideTransaction } = harness();

    await service.grantRole({ actor: SYSTEM_ACTOR, userId: 'user-1', roleCode: 'teacher' });

    expect(audits).toEqual([
      {
        occurredAt: now,
        actorUserId: null,
        actionCode: AUDIT_ACTIONS.IDENTITY_ROLE_GRANT,
        entityType: 'user',
        entityId: 'user-1',
        before: null,
        after: { roleCode: 'teacher' },
        requestId: null,
      },
    ]);
    expect(refreshSessionsOf).toHaveBeenCalledWith('user-1');
    expect(refreshedInsideTransaction).toEqual([false]);
  });

  it('audits a revoke with the removed value in `before`', async () => {
    const { service, audits } = harness();

    await service.revokePermission({
      actor: centerAdmin,
      userId: 'user-1',
      permissionCode: 'exam.create',
      requestId: 'req-9',
    });

    expect(audits[0]).toMatchObject({
      actorUserId: 'center-admin-1',
      actionCode: AUDIT_ACTIONS.IDENTITY_PERMISSION_REVOKE,
      before: { permissionCode: 'exam.create' },
      after: null,
      requestId: 'req-9',
    });
  });

  it('neither audits nor touches sessions when nothing changed', async () => {
    const { service, audits, refreshSessionsOf } = harness({
      async grantRole() {
        return 'exists';
      },
      async revokeRole() {
        return 'absent';
      },
    });

    await service.grantRole({ actor: centerAdmin, userId: 'user-1', roleCode: 'teacher' });
    await service.revokeRole({ actor: centerAdmin, userId: 'user-1', roleCode: 'teacher' });

    expect(audits).toEqual([]);
    expect(refreshSessionsOf).not.toHaveBeenCalled();
  });

  it('forbids granting the admin role without admin.all', async () => {
    const { service, audits } = harness();

    await expect(
      service.grantRole({ actor: centerAdmin, userId: 'user-1', roleCode: 'admin' }),
    ).rejects.toMatchObject({
      code: ERROR_CODES.AUTH_FORBIDDEN,
      status: 403,
    } satisfies Partial<AppError>);
    expect(audits).toEqual([]);
  });

  it('rejects an unknown user', async () => {
    const { service } = harness();

    await expect(
      service.grantRole({ actor: SYSTEM_ACTOR, userId: 'missing', roleCode: 'teacher' }),
    ).rejects.toMatchObject({ code: ERROR_CODES.NOT_FOUND } satisfies Partial<AppError>);
  });
});
