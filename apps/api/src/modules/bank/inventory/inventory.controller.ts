import { Controller, Get, Query } from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  PERMISSIONS,
  inventoryQuerySchema,
  type InventoryGrid,
  type InventoryQuery,
  type SessionUser,
} from '@educational-arena/shared';
import { ApiZodQuery } from '#platform/openapi/zod-openapi.js';
import { CurrentUser } from '#modules/identity/guards/current-user.decorator.js';
import { RequirePermissions } from '#modules/identity/guards/require-permissions.decorator.js';
import { toBankActor } from '../bank-actor.js';
import { InventoryService } from './inventory.service.js';

@ApiTags('bank')
@ApiCookieAuth()
@Controller('bank/inventory')
export class InventoryController {
  constructor(private readonly inventory: InventoryService) {}

  @Get()
  @RequirePermissions(PERMISSIONS.BANK_READ)
  @ApiOperation({
    summary:
      'Usable approved questions per topic × format × level (parents roll up)',
  })
  @ApiZodQuery(inventoryQuerySchema)
  getInventory(
    @CurrentUser() user: SessionUser,
    @Query({ schema: inventoryQuerySchema }) query: InventoryQuery,
  ): Promise<InventoryGrid> {
    return this.inventory.getGrid(query, toBankActor(user));
  }
}
