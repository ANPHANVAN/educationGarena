import { describe, expect, it } from 'vitest';
import { AppError, AUDIT_ACTIONS, ERROR_CODES } from '@educational-arena/shared';
import type { ClockPort } from '#platform/clock/clock.port.js';
import type { TransactionPort } from '#platform/database/transaction.port.js';
import type { AuditEntry, AuditPort } from '#modules/audit/ports/audit.port.js';
import type { UserAccessRepository } from './ports/user-access.repository.js';
import { IdentityAccessService } from './identity-access.service.js';

const now = new Date('2026-12-07T12:00:00.000Z');

function harness(overrides: Partial<UserAccessRepository> = {}) {
  const audits: AuditEntry[] = [];
  const access: UserAccessRepository = {
    async findUserById(id) {
      return id === 'missing' ? null : { id };
    },
    async findRoleIdByCode(code) {
      return code === 'teacher' ? 'role-teacher' : null;
    },
    async findPermissionIdByCode(code) {
      return code === 'exam.create' ? 'perm-exam' : null;
    },
    async grantRole() {
      return 'created';
    },
    async grantPermission() {
      return 'created';
    },
    ...overrides,
  };
  const audit: AuditPort = {
    async record(entry) {
      audits.push(entry);
    },
  };
  const tx: TransactionPort = { run: (work) => work() };
  const clock: ClockPort = { now: () => now };
  return {
    audits,
    service: new IdentityAccessService(access, audit, tx, clock),
  };
}

describe('IdentityAccessService', () => {
  it('audits a new role grant, including a system actor', async () => {
    const { service, audits } = harness();

    await service.grantRole({
      actorUserId: null,
      userId: 'user-1',
      roleCode: 'teacher',
    });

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
  });

  it('does not audit when the role is already granted', async () => {
    const { service, audits } = harness({
      async grantRole() {
        return 'exists';
      },
    });

    await service.grantRole({
      actorUserId: 'admin-1',
      userId: 'user-1',
      roleCode: 'teacher',
    });

    expect(audits).toEqual([]);
  });

  it('audits a new direct permission', async () => {
    const { service, audits } = harness();

    await service.grantPermission({
      actorUserId: 'admin-1',
      userId: 'user-1',
      permissionCode: 'exam.create',
      requestId: 'req-9',
    });

    expect(audits[0]?.actionCode).toBe(AUDIT_ACTIONS.IDENTITY_PERMISSION_GRANT);
    expect(audits[0]?.after).toEqual({ permissionCode: 'exam.create' });
    expect(audits[0]?.requestId).toBe('req-9');
  });

  it('rejects an unknown user', async () => {
    const { service } = harness();

    await expect(
      service.grantRole({
        actorUserId: null,
        userId: 'missing',
        roleCode: 'teacher',
      }),
    ).rejects.toMatchObject({
      code: ERROR_CODES.NOT_FOUND,
    } satisfies Partial<AppError>);
  });
});
