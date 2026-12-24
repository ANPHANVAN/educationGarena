import { Controller, Get, Param, ParseUUIDPipe, Query } from '@nestjs/common';
import {
  ApiCookieAuth,
  ApiForbiddenResponse,
  ApiOkResponse,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import {
  adminUserListQuerySchema,
  PERMISSIONS,
  type AdminUserListQuery,
} from '@educational-arena/shared';
import { RequirePermissions } from '../guards/require-permissions.decorator.js';
import { AccessDirectoryService } from './access-directory.service.js';

/** Read side of the access screens: users, roles, permissions and who holds what. */
@ApiTags('admin')
@ApiCookieAuth()
@ApiForbiddenResponse({ description: 'Missing user.role.grant' })
@RequirePermissions(PERMISSIONS.USER_ROLE_GRANT)
@Controller('admin')
export class AccessDirectoryController {
  constructor(private readonly directory: AccessDirectoryService) {}

  @Get('users')
  @ApiOperation({ summary: 'List live users (paged, newest first)' })
  @ApiQuery({ name: 'q', required: false, description: 'Email or display name contains' })
  @ApiQuery({ name: 'roleCode', required: false })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiOkResponse({ description: 'AdminUserPage' })
  listUsers(@Query({ schema: adminUserListQuerySchema }) query: AdminUserListQuery) {
    return this.directory.listUsers(query);
  }

  @Get('users/:userId')
  @ApiOperation({ summary: 'User with roles, direct and effective permissions' })
  @ApiOkResponse({ description: 'AdminUserDetail' })
  getUser(@Param('userId', ParseUUIDPipe) userId: string) {
    return this.directory.getUser(userId);
  }

  @Get('roles')
  @ApiOperation({ summary: 'List roles with their permissions and holder count' })
  @ApiOkResponse({ description: 'AdminRole[]' })
  listRoles() {
    return this.directory.listRoles();
  }

  @Get('roles/:roleCode')
  @ApiOperation({ summary: 'One role with its permissions' })
  @ApiOkResponse({ description: 'AdminRole' })
  getRole(@Param('roleCode') roleCode: string) {
    return this.directory.getRole(roleCode);
  }

  @Get('permissions')
  @ApiOperation({ summary: 'List permissions with the roles that hold them' })
  @ApiOkResponse({ description: 'AdminPermission[]' })
  listPermissions() {
    return this.directory.listPermissions();
  }
}
