import {
  Body,
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import {
  ApiBody,
  ApiCookieAuth,
  ApiForbiddenResponse,
  ApiNoContentResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import {
  grantPermissionSchema,
  grantRoleSchema,
  PERMISSIONS,
  type GrantPermissionBody,
  type GrantRoleBody,
  type SessionUser,
} from '@educational-arena/shared';
import { CurrentUser } from '../guards/current-user.decorator.js';
import { RequirePermissions } from '../guards/require-permissions.decorator.js';
import { IdentityAccessService, type AccessActor } from '../identity-access.service.js';
import { GrantPermissionDto, GrantRoleDto } from './user-access.dto.js';

function toActor(user: SessionUser): AccessActor {
  return { userId: user.id, permissionCodes: user.permissions };
}

/** Minimal admin API (no UI): idempotent grant/revoke, each change audited. */
@ApiTags('admin')
@ApiCookieAuth()
@ApiForbiddenResponse({ description: 'Missing user.role.grant, or admin.all for admin access' })
@RequirePermissions(PERMISSIONS.USER_ROLE_GRANT)
@Controller('admin/users/:userId')
export class UserAccessController {
  constructor(private readonly access: IdentityAccessService) {}

  @Post('roles')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Grant a role' })
  @ApiBody({ type: GrantRoleDto })
  @ApiNoContentResponse()
  grantRole(
    @CurrentUser() actor: SessionUser,
    @Param('userId', ParseUUIDPipe) userId: string,
    @Body({ schema: grantRoleSchema }) body: GrantRoleBody,
  ) {
    return this.access.grantRole({ actor: toActor(actor), userId, roleCode: body.roleCode });
  }

  @Delete('roles/:roleCode')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Revoke a role' })
  @ApiNoContentResponse()
  revokeRole(
    @CurrentUser() actor: SessionUser,
    @Param('userId', ParseUUIDPipe) userId: string,
    @Param('roleCode') roleCode: string,
  ) {
    return this.access.revokeRole({ actor: toActor(actor), userId, roleCode });
  }

  @Post('permissions')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Grant a direct permission' })
  @ApiBody({ type: GrantPermissionDto })
  @ApiNoContentResponse()
  grantPermission(
    @CurrentUser() actor: SessionUser,
    @Param('userId', ParseUUIDPipe) userId: string,
    @Body({ schema: grantPermissionSchema }) body: GrantPermissionBody,
  ) {
    return this.access.grantPermission({
      actor: toActor(actor),
      userId,
      permissionCode: body.permissionCode,
    });
  }

  @Delete('permissions/:permissionCode')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Revoke a direct permission' })
  @ApiNoContentResponse()
  revokePermission(
    @CurrentUser() actor: SessionUser,
    @Param('userId', ParseUUIDPipe) userId: string,
    @Param('permissionCode') permissionCode: string,
  ) {
    return this.access.revokePermission({ actor: toActor(actor), userId, permissionCode });
  }
}
