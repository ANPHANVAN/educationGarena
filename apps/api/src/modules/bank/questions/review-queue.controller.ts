import { Controller, Get, Query } from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  PERMISSIONS,
  reviewQueueQuerySchema,
  type ReviewQueuePage,
  type ReviewQueueQuery,
  type SessionUser,
} from '@educational-arena/shared';
import { ApiZodQuery } from '#platform/openapi/zod-openapi.js';
import { CurrentUser } from '#modules/identity/guards/current-user.decorator.js';
import { RequirePermissions } from '#modules/identity/guards/require-permissions.decorator.js';
import { toBankActor } from '../bank-actor.js';
import { QuestionLifecycleService } from './question-lifecycle.service.js';

@ApiTags('bank')
@ApiCookieAuth()
@Controller('bank/review/questions')
export class ReviewQueueController {
  constructor(private readonly lifecycle: QuestionLifecycleService) {}

  @Get()
  @RequirePermissions(PERMISSIONS.BANK_REVIEW)
  @ApiOperation({
    summary: 'System questions waiting for review, with duplicate-stem flags',
  })
  @ApiZodQuery(reviewQueueQuerySchema)
  listReviewQueue(
    @CurrentUser() user: SessionUser,
    @Query({ schema: reviewQueueQuerySchema }) query: ReviewQueueQuery,
  ): Promise<ReviewQueuePage> {
    return this.lifecycle.listReviewQueue(query, toBankActor(user));
  }
}
