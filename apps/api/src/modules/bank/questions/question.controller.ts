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
  ApiCookieAuth,
  ApiForbiddenResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import {
  PERMISSIONS,
  questionInputSchema,
  questionListQuerySchema,
  type QuestionDetail,
  type QuestionInput,
  type QuestionListQuery,
  type QuestionPage,
  type SessionUser,
} from '@educational-arena/shared';
import { ApiZodBody, ApiZodQuery } from '#platform/openapi/zod-openapi.js';
import { CurrentUser } from '#modules/identity/guards/current-user.decorator.js';
import { RequirePermissions } from '#modules/identity/guards/require-permissions.decorator.js';
import { toBankActor } from '../bank-actor.js';
import { QuestionService } from './question.service.js';

@ApiTags('bank')
@ApiCookieAuth()
@Controller('bank/questions')
export class QuestionController {
  constructor(private readonly questions: QuestionService) {}

  @Get()
  @RequirePermissions(PERMISSIONS.BANK_READ)
  @ApiOperation({ summary: 'List questions in the read scope (filters + paging)' })
  @ApiZodQuery(questionListQuerySchema)
  listQuestions(
    @CurrentUser() user: SessionUser,
    @Query({ schema: questionListQuerySchema }) query: QuestionListQuery,
  ): Promise<QuestionPage> {
    return this.questions.listQuestions(query, toBankActor(user));
  }

  @Get(':id')
  @RequirePermissions(PERMISSIONS.BANK_READ)
  @ApiOperation({ summary: 'Question with answer key (404 when outside the read scope)' })
  @ApiNotFoundResponse()
  getQuestion(
    @CurrentUser() user: SessionUser,
    @Param('id', ParseUUIDPipe) questionId: string,
  ): Promise<QuestionDetail> {
    return this.questions.getQuestion(questionId, toBankActor(user));
  }

  @Post()
  @RequirePermissions(PERMISSIONS.BANK_WRITE)
  @ApiOperation({ summary: 'Create a draft question (format-specific body by itemFormat)' })
  @ApiZodBody(questionInputSchema)
  createQuestion(
    @CurrentUser() user: SessionUser,
    @Body({ schema: questionInputSchema }) body: QuestionInput,
  ): Promise<QuestionDetail> {
    return this.questions.createQuestion(body, toBankActor(user));
  }

  @Patch(':id')
  @RequirePermissions(PERMISSIONS.BANK_WRITE)
  @ApiOperation({ summary: 'Replace a question; the item format cannot change' })
  @ApiZodBody(questionInputSchema)
  @ApiForbiddenResponse({ description: 'Readable but not editable by this user' })
  updateQuestion(
    @CurrentUser() user: SessionUser,
    @Param('id', ParseUUIDPipe) questionId: string,
    @Body({ schema: questionInputSchema }) body: QuestionInput,
  ): Promise<QuestionDetail> {
    return this.questions.updateQuestion(questionId, body, toBankActor(user));
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @RequirePermissions(PERMISSIONS.BANK_WRITE)
  @ApiOperation({ summary: 'Soft-delete a draft or rejected question' })
  @ApiNoContentResponse()
  deleteQuestion(
    @CurrentUser() user: SessionUser,
    @Param('id', ParseUUIDPipe) questionId: string,
  ): Promise<void> {
    return this.questions.deleteQuestion(questionId, toBankActor(user));
  }
}
