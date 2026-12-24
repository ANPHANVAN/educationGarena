import { Controller, Get } from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { PERMISSIONS, type BankLookups, type SessionUser } from '@educational-arena/shared';
import { CurrentUser } from '#modules/identity/guards/current-user.decorator.js';
import { RequirePermissions } from '#modules/identity/guards/require-permissions.decorator.js';
import { toBankActor } from '../bank-actor.js';
import { BankLookupService } from './bank-lookup.service.js';

@ApiTags('bank')
@ApiCookieAuth()
@Controller('bank/lookups')
export class BankLookupController {
  constructor(private readonly lookups: BankLookupService) {}

  @Get()
  @RequirePermissions(PERMISSIONS.BANK_READ)
  @ApiOperation({
    summary: 'Subjects + topics, formats, levels, grades, ownership layers, competencies',
  })
  getLookups(@CurrentUser() user: SessionUser): Promise<BankLookups> {
    return this.lookups.getLookups(toBankActor(user));
  }
}
