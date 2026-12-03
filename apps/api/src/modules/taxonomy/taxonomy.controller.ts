import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { PERMISSIONS } from '@educational-arena/shared';
import { PermissionGuard } from '#modules/identity/guards/permission.guard.js';
import { RequirePermissions } from '#modules/identity/guards/require-permissions.decorator.js';
import { TaxonomyService } from './taxonomy.service.js';

@ApiTags('taxonomy')
@ApiCookieAuth()
@Controller('taxonomy')
@UseGuards(PermissionGuard)
export class TaxonomyController {
  constructor(private readonly taxonomy: TaxonomyService) {}

  @Get('subjects')
  @RequirePermissions(PERMISSIONS.TAXONOMY_READ)
  @ApiOperation({ summary: 'List subjects + topics (requires taxonomy.read)' })
  listSubjects() {
    return this.taxonomy.listSubjects();
  }
}
