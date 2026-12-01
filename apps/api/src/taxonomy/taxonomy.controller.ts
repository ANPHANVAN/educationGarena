import { Controller, Get, UseGuards } from '@nestjs/common';
import { PERMISSIONS } from '@educational-arena/shared';
import { PermissionGuard } from '../identity/guards/permission.guard.js';
import { RequirePermissions } from '../identity/guards/require-permissions.decorator.js';
import { TaxonomyService } from './taxonomy.service.js';

@Controller('taxonomy')
@UseGuards(PermissionGuard)
export class TaxonomyController {
  constructor(private readonly taxonomy: TaxonomyService) {}

  @Get('subjects')
  @RequirePermissions(PERMISSIONS.TAXONOMY_READ)
  listSubjects() {
    return this.taxonomy.listSubjects();
  }
}
