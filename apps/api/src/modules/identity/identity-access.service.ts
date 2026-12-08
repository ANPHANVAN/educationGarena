import { Inject, Injectable } from '@nestjs/common';
import { AppError, AUDIT_ACTIONS, ERROR_CODES } from '@educational-arena/shared';
import { CLOCK_PORT, type ClockPort } from '#platform/clock/clock.port.js';
import { TRANSACTION_PORT, type TransactionPort } from '#platform/database/transaction.port.js';
import { AUDIT_PORT, type AuditPort } from '#modules/audit/ports/audit.port.js';
import {
  USER_ACCESS_REPOSITORY,
  type UserAccessRepository,
} from './ports/user-access.repository.js';

export type GrantRoleInput = {
  actorUserId: string | null;
  userId: string;
  roleCode: string;
  requestId?: string | null;
};

export type GrantPermissionInput = {
  actorUserId: string | null;
  userId: string;
  permissionCode: string;
  requestId?: string | null;
};

@Injectable()
export class IdentityAccessService {
  constructor(
    @Inject(USER_ACCESS_REPOSITORY) private readonly access: UserAccessRepository,
    @Inject(AUDIT_PORT) private readonly audit: AuditPort,
    @Inject(TRANSACTION_PORT) private readonly tx: TransactionPort,
    @Inject(CLOCK_PORT) private readonly clock: ClockPort,
  ) {}

  async grantRole(input: GrantRoleInput): Promise<void> {
    await this.tx.run(async () => {
      await this.requireUser(input.userId);
      const roleId = await this.access.findRoleIdByCode(input.roleCode);
      if (!roleId) {
        throw new AppError(ERROR_CODES.NOT_FOUND, 'Role not found', 404);
      }
      const result = await this.access.grantRole(input.userId, roleId);
      if (result === 'exists') return;
      await this.audit.record({
        occurredAt: this.clock.now(),
        actorUserId: input.actorUserId,
        actionCode: AUDIT_ACTIONS.IDENTITY_ROLE_GRANT,
        entityType: 'user',
        entityId: input.userId,
        before: null,
        after: { roleCode: input.roleCode },
        requestId: input.requestId ?? null,
      });
    });
  }

  async grantPermission(input: GrantPermissionInput): Promise<void> {
    await this.tx.run(async () => {
      await this.requireUser(input.userId);
      const permissionId = await this.access.findPermissionIdByCode(input.permissionCode);
      if (!permissionId) {
        throw new AppError(ERROR_CODES.NOT_FOUND, 'Permission not found', 404);
      }
      const result = await this.access.grantPermission(input.userId, permissionId);
      if (result === 'exists') return;
      await this.audit.record({
        occurredAt: this.clock.now(),
        actorUserId: input.actorUserId,
        actionCode: AUDIT_ACTIONS.IDENTITY_PERMISSION_GRANT,
        entityType: 'user',
        entityId: input.userId,
        before: null,
        after: { permissionCode: input.permissionCode },
        requestId: input.requestId ?? null,
      });
    });
  }

  private async requireUser(userId: string): Promise<void> {
    const user = await this.access.findUserById(userId);
    if (!user) {
      throw new AppError(ERROR_CODES.NOT_FOUND, 'User not found', 404);
    }
  }
}
