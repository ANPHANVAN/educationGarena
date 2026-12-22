import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiConflictResponse,
  ApiCookieAuth,
  ApiForbiddenResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import {
  PERMISSIONS,
  stimulusInputSchema,
  stimulusListQuerySchema,
  type SessionUser,
  type StimulusDetail,
  type StimulusInput,
  type StimulusListQuery,
  type StimulusPage,
} from '@educational-arena/shared';
import { ApiZodBody, ApiZodQuery } from '#platform/openapi/zod-openapi.js';
import { CurrentUser } from '#modules/identity/guards/current-user.decorator.js';
import { RequirePermissions } from '#modules/identity/guards/require-permissions.decorator.js';
import { toBankActor } from '../bank-actor.js';
import { StimulusService } from './stimulus.service.js';

@ApiTags('bank')
@ApiCookieAuth()
@Controller('bank/stimuli')
export class StimulusController {
  constructor(private readonly stimuli: StimulusService) {}

  @Get()
  @RequirePermissions(PERMISSIONS.BANK_READ)
  @ApiOperation({
    summary: 'Own stimuli plus those used by approved system questions',
  })
  @ApiZodQuery(stimulusListQuerySchema)
  listStimuli(
    @CurrentUser() user: SessionUser,
    @Query({ schema: stimulusListQuerySchema }) query: StimulusListQuery,
  ): Promise<StimulusPage> {
    return this.stimuli.listStimuli(query, toBankActor(user));
  }

  @Get(':id')
  @RequirePermissions(PERMISSIONS.BANK_READ)
  @ApiOperation({
    summary: 'Stimulus with images (404 when outside the read scope)',
  })
  @ApiNotFoundResponse()
  getStimulus(
    @CurrentUser() user: SessionUser,
    @Param('id', ParseUUIDPipe) stimulusId: string,
  ): Promise<StimulusDetail> {
    return this.stimuli.getStimulus(stimulusId, toBankActor(user));
  }

  @Post()
  @RequirePermissions(PERMISSIONS.BANK_WRITE)
  @ApiOperation({
    summary: 'Create a stimulus (shared passage for several questions)',
  })
  @ApiZodBody(stimulusInputSchema)
  createStimulus(
    @CurrentUser() user: SessionUser,
    @Body({ schema: stimulusInputSchema }) body: StimulusInput,
  ): Promise<StimulusDetail> {
    return this.stimuli.createStimulus(body, toBankActor(user));
  }

  @Patch(':id')
  @RequirePermissions(PERMISSIONS.BANK_WRITE)
  @ApiOperation({
    summary: 'Replace a stimulus; the subject is fixed once questions use it',
  })
  @ApiZodBody(stimulusInputSchema)
  @ApiForbiddenResponse({ description: 'Only the author edits' })
  updateStimulus(
    @CurrentUser() user: SessionUser,
    @Param('id', ParseUUIDPipe) stimulusId: string,
    @Body({ schema: stimulusInputSchema }) body: StimulusInput,
  ): Promise<StimulusDetail> {
    return this.stimuli.updateStimulus(stimulusId, body, toBankActor(user));
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @RequirePermissions(PERMISSIONS.BANK_WRITE)
  @ApiOperation({ summary: 'Soft-delete a stimulus no live question uses' })
  @ApiNoContentResponse()
  @ApiConflictResponse({ description: 'Live questions still use the stimulus' })
  deleteStimulus(
    @CurrentUser() user: SessionUser,
    @Param('id', ParseUUIDPipe) stimulusId: string,
  ): Promise<void> {
    return this.stimuli.deleteStimulus(stimulusId, toBankActor(user));
  }
}
