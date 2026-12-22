import { ApiProperty } from '@nestjs/swagger';
import { PERMISSIONS, ROLE_CODES } from '@educational-arena/shared';

/** Swagger-only shapes; runtime validation uses the Zod schemas from `shared`. */
export class GrantRoleDto {
  @ApiProperty({ enum: Object.values(ROLE_CODES), example: ROLE_CODES.TEACHER })
  roleCode!: string;
}

export class GrantPermissionDto {
  @ApiProperty({ enum: Object.values(PERMISSIONS), example: PERMISSIONS.EXAM_CREATE })
  permissionCode!: string;
}
