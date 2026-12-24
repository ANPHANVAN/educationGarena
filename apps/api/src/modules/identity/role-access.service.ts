import { Inject, Injectable } from '@nestjs/common';
import {
  AppError,
  AUDIT_ACTIONS,
  ERROR_CODES,
  isPinnedRolePermission,
  PERMISSIONS,
  type AuditActionCode,
} from '@educational-arena/shared';
import { CLOCK_PORT, type ClockPort } from '#platform/clock/clock.port.js';
import { TRANSACTION_PORT, type TransactionPort } from '#platform/database/transaction.port.js';
import { AUDIT_PORT, type AuditPort } from '#modules/audit/ports/audit.port.js';
import type { AccessActor } from './identity-access.service.js';
import {
  ROLE_ACCESS_REPOSITORY,
  type RoleAccessRepository,
} from './ports/role-access.repository.js';
import { UserSessionSyncService } from './user-session-sync.service.js';

export type RolePermissionChangeInput = {
  actor: AccessActor;
  roleCode: string;
  permissionCode: string;
  requestId?: string | null;
};

type RolePermissionChange = {
  isGrant: boolean;
  /** Returns true when a row was actually inserted/deleted. */
  applyToRole: (roleId: string, permissionId: string) => Promise<boolean>;
  actionCode: AuditActionCode;
};

/**
 * Editing a role changes access for every holder at once, so it needs `admin.all`
 * (holders of `user.role.grant` only assign existing roles to users).
 */
@Injectable()
export class RoleAccessService {
  constructor(
    @Inject(ROLE_ACCESS_REPOSITORY) private readonly roles: RoleAccessRepository,
    @Inject(AUDIT_PORT) private readonly audit: AuditPort,
    @Inject(TRANSACTION_PORT) private readonly tx: TransactionPort,
    @Inject(CLOCK_PORT) private readonly clock: ClockPort,
    private readonly sessionSync: UserSessionSyncService,
  ) {}

  grantRolePermission(input: RolePermissionChangeInput): Promise<void> {
    return this.applyChange(input, {
      isGrant: true,
      applyToRole: async (roleId, permissionId) =>
        (await this.roles.grantRolePermission(roleId, permissionId)) === 'created',
      actionCode: AUDIT_ACTIONS.IDENTITY_ROLE_PERMISSION_GRANT,
    });
  }

  async revokeRolePermission(input: RolePermissionChangeInput): Promise<void> {
    if (isPinnedRolePermission(input.roleCode, input.permissionCode)) {
      throw new AppError(
        ERROR_CODES.CONFLICT,
        'The admin role must keep admin.all',
        409,
      );
    }
    return this.applyChange(input, {
      isGrant: false,
      applyToRole: async (roleId, permissionId) =>
        (await this.roles.revokeRolePermission(roleId, permissionId)) === 'removed',
      actionCode: AUDIT_ACTIONS.IDENTITY_ROLE_PERMISSION_REVOKE,
    });
  }

  private async applyChange(
    input: RolePermissionChangeInput,
    change: RolePermissionChange,
  ): Promise<void> {
    this.assertActorMayEditRoles(input.actor);

    const changedRoleId = await this.tx.run(async () => {
      const { roleId, permissionId } = await this.requireRoleAndPermission(input);
      const hasRowChanged = await change.applyToRole(roleId, permissionId);
      if (!hasRowChanged) return null;
      await this.recordAudit(input, change, roleId);
      return roleId;
    });

    if (changedRoleId) await this.refreshSessionsOfHolders(changedRoleId);
  }

  private assertActorMayEditRoles(actor: AccessActor): void {
    if (!actor.permissionCodes.includes(PERMISSIONS.ADMIN_ALL)) {
      throw new AppError(
        ERROR_CODES.AUTH_FORBIDDEN,
        'Only admin.all may change role permissions',
        403,
      );
    }
  }

  private async requireRoleAndPermission(input: RolePermissionChangeInput) {
    const roleId = await this.roles.findRoleIdByCode(input.roleCode);
    if (!roleId) throw new AppError(ERROR_CODES.NOT_FOUND, 'Role not found', 404);
    const permissionId = await this.roles.findPermissionIdByCode(input.permissionCode);
    if (!permissionId) throw new AppError(ERROR_CODES.NOT_FOUND, 'Permission not found', 404);
    return { roleId, permissionId };
  }

  private async recordAudit(
    input: RolePermissionChangeInput,
    change: RolePermissionChange,
    roleId: string,
  ): Promise<void> {
    const auditValue = { roleCode: input.roleCode, permissionCode: input.permissionCode };
    await this.audit.record({
      occurredAt: this.clock.now(),
      actorUserId: input.actor.userId,
      actionCode: change.actionCode,
      entityType: 'role',
      entityId: roleId,
      before: change.isGrant ? null : auditValue,
      after: change.isGrant ? auditValue : null,
      requestId: input.requestId ?? null,
    });
  }

  private async refreshSessionsOfHolders(roleId: string): Promise<void> {
    const holderIds = await this.roles.listUserIdsByRoleId(roleId);
    for (const userId of holderIds) {
      await this.sessionSync.refreshSessionsOf(userId);
    }
  }
}
