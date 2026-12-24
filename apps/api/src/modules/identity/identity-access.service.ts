import { Inject, Injectable } from '@nestjs/common';
import {
  AppError,
  AUDIT_ACTIONS,
  ERROR_CODES,
  isPrivilegedPermission,
  isPrivilegedRole,
  PERMISSIONS,
  type AuditActionCode,
  type SessionUser,
} from '@educational-arena/shared';
import { CLOCK_PORT, type ClockPort } from '#platform/clock/clock.port.js';
import { TRANSACTION_PORT, type TransactionPort } from '#platform/database/transaction.port.js';
import { AUDIT_PORT, type AuditPort } from '#modules/audit/ports/audit.port.js';
import {
  USER_ACCESS_REPOSITORY,
  type UserAccessRepository,
} from './ports/user-access.repository.js';
import { UserSessionSyncService } from './user-session-sync.service.js';

/** Who changes access. `permissionCodes` gates privileged grants (admin role / admin.all). */
export type AccessActor = { userId: string | null; permissionCodes: readonly string[] };

export function toAccessActor(user: SessionUser): AccessActor {
  return { userId: user.id, permissionCodes: user.permissions };
}

export const SYSTEM_ACTOR: AccessActor = {
  userId: null,
  permissionCodes: Object.values(PERMISSIONS),
};

type AccessChangeInput = { actor: AccessActor; userId: string; requestId?: string | null };
export type RoleChangeInput = AccessChangeInput & { roleCode: string };
export type PermissionChangeInput = AccessChangeInput & { permissionCode: string };

type AccessOperation = 'grant' | 'revoke';

type AccessChange = {
  operation: AccessOperation;
  isPrivileged: boolean;
  findTargetId: () => Promise<string | null>;
  targetNotFoundMessage: string;
  /** Returns true when a row was actually inserted/deleted. */
  applyToTarget: (targetId: string) => Promise<boolean>;
  actionCode: AuditActionCode;
  auditValue: Record<string, string>;
};

@Injectable()
export class IdentityAccessService {
  constructor(
    @Inject(USER_ACCESS_REPOSITORY) private readonly access: UserAccessRepository,
    @Inject(AUDIT_PORT) private readonly audit: AuditPort,
    @Inject(TRANSACTION_PORT) private readonly tx: TransactionPort,
    @Inject(CLOCK_PORT) private readonly clock: ClockPort,
    private readonly sessionSync: UserSessionSyncService,
  ) {}

  grantRole(input: RoleChangeInput): Promise<void> {
    return this.applyChange(input, {
      ...this.describeRoleChange(input),
      operation: 'grant',
      applyToTarget: async (roleId) =>
        (await this.access.grantRole(input.userId, roleId)) === 'created',
      actionCode: AUDIT_ACTIONS.IDENTITY_ROLE_GRANT,
    });
  }

  revokeRole(input: RoleChangeInput): Promise<void> {
    return this.applyChange(input, {
      ...this.describeRoleChange(input),
      operation: 'revoke',
      applyToTarget: async (roleId) =>
        (await this.access.revokeRole(input.userId, roleId)) === 'removed',
      actionCode: AUDIT_ACTIONS.IDENTITY_ROLE_REVOKE,
    });
  }

  grantPermission(input: PermissionChangeInput): Promise<void> {
    return this.applyChange(input, {
      ...this.describePermissionChange(input),
      operation: 'grant',
      applyToTarget: async (permissionId) =>
        (await this.access.grantPermission(input.userId, permissionId)) === 'created',
      actionCode: AUDIT_ACTIONS.IDENTITY_PERMISSION_GRANT,
    });
  }

  revokePermission(input: PermissionChangeInput): Promise<void> {
    return this.applyChange(input, {
      ...this.describePermissionChange(input),
      operation: 'revoke',
      applyToTarget: async (permissionId) =>
        (await this.access.revokePermission(input.userId, permissionId)) === 'removed',
      actionCode: AUDIT_ACTIONS.IDENTITY_PERMISSION_REVOKE,
    });
  }

  private describeRoleChange(input: RoleChangeInput) {
    return {
      isPrivileged: isPrivilegedRole(input.roleCode),
      findTargetId: () => this.access.findRoleIdByCode(input.roleCode),
      targetNotFoundMessage: 'Role not found',
      auditValue: { roleCode: input.roleCode },
    };
  }

  private describePermissionChange(input: PermissionChangeInput) {
    return {
      isPrivileged: isPrivilegedPermission(input.permissionCode),
      findTargetId: () => this.access.findPermissionIdByCode(input.permissionCode),
      targetNotFoundMessage: 'Permission not found',
      auditValue: { permissionCode: input.permissionCode },
    };
  }

  private async applyChange(input: AccessChangeInput, change: AccessChange): Promise<void> {
    this.assertActorMayChange(input.actor, change.isPrivileged);

    const hasChanged = await this.tx.run(async () => {
      await this.requireUser(input.userId);
      const targetId = await change.findTargetId();
      if (!targetId) throw new AppError(ERROR_CODES.NOT_FOUND, change.targetNotFoundMessage, 404);

      const hasRowChanged = await change.applyToTarget(targetId);
      if (hasRowChanged) await this.recordAudit(input, change);
      return hasRowChanged;
    });

    if (hasChanged) await this.sessionSync.refreshSessionsOf(input.userId);
  }

  private assertActorMayChange(actor: AccessActor, isPrivileged: boolean): void {
    if (isPrivileged && !actor.permissionCodes.includes(PERMISSIONS.ADMIN_ALL)) {
      throw new AppError(
        ERROR_CODES.AUTH_FORBIDDEN,
        'Only admin.all may change admin access',
        403,
      );
    }
  }

  private async recordAudit(input: AccessChangeInput, change: AccessChange): Promise<void> {
    const isGrant = change.operation === 'grant';
    await this.audit.record({
      occurredAt: this.clock.now(),
      actorUserId: input.actor.userId,
      actionCode: change.actionCode,
      entityType: 'user',
      entityId: input.userId,
      before: isGrant ? null : change.auditValue,
      after: isGrant ? change.auditValue : null,
      requestId: input.requestId ?? null,
    });
  }

  private async requireUser(userId: string): Promise<void> {
    const user = await this.access.findUserById(userId);
    if (!user) {
      throw new AppError(ERROR_CODES.NOT_FOUND, 'User not found', 404);
    }
  }
}
