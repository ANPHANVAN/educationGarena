import {
  Body,
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  Post,
} from '@nestjs/common';
import {
  ApiBody,
  ApiConflictResponse,
  ApiCookieAuth,
  ApiForbiddenResponse,
  ApiNoContentResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import {
  grantPermissionSchema,
  PERMISSIONS,
  type GrantPermissionBody,
  type SessionUser,
} from '@educational-arena/shared';
import { CurrentUser } from '../guards/current-user.decorator.js';
import { RequirePermissions } from '../guards/require-permissions.decorator.js';
import { toAccessActor } from '../identity-access.service.js';
import { RoleAccessService } from '../role-access.service.js';
import { GrantPermissionDto } from './user-access.dto.js';

/** Idempotent grant/revoke of a permission on a role; holders' sessions refresh after commit. */
@ApiTags('admin')
@ApiCookieAuth()
@ApiForbiddenResponse({ description: 'Missing user.role.grant, or admin.all to edit a role' })
@RequirePermissions(PERMISSIONS.USER_ROLE_GRANT)
@Controller('admin/roles/:roleCode/permissions')
export class RolePermissionController {
  constructor(private readonly roleAccess: RoleAccessService) {}

  @Post()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Grant a permission to a role (admin.all)' })
  @ApiBody({ type: GrantPermissionDto })
  @ApiNoContentResponse()
  grantRolePermission(
    @CurrentUser() actor: SessionUser,
    @Param('roleCode') roleCode: string,
    @Body({ schema: grantPermissionSchema }) body: GrantPermissionBody,
  ) {
    return this.roleAccess.grantRolePermission({
      actor: toAccessActor(actor),
      roleCode,
      permissionCode: body.permissionCode,
    });
  }

  @Delete(':permissionCode')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Revoke a permission from a role (admin.all)' })
  @ApiNoContentResponse()
  @ApiConflictResponse({ description: 'admin.all cannot be removed from the admin role' })
  revokeRolePermission(
    @CurrentUser() actor: SessionUser,
    @Param('roleCode') roleCode: string,
    @Param('permissionCode') permissionCode: string,
  ) {
    return this.roleAccess.revokeRolePermission({
      actor: toAccessActor(actor),
      roleCode,
      permissionCode,
    });
  }
}
