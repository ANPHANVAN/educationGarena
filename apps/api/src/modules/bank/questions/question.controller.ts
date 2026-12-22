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
  LIFECYCLE_ACTIONS,
  PERMISSIONS,
  questionApproveInputSchema,
  questionDuplicatesQuerySchema,
  questionInputSchema,
  questionListQuerySchema,
  questionRejectInputSchema,
  type QuestionApproveInput,
  type QuestionDetail,
  type QuestionDuplicates,
  type QuestionDuplicatesQuery,
  type QuestionInput,
  type QuestionListQuery,
  type QuestionPage,
  type QuestionRejectInput,
  type SessionUser,
} from '@educational-arena/shared';
import { ApiZodBody, ApiZodQuery } from '#platform/openapi/zod-openapi.js';
import { CurrentUser } from '#modules/identity/guards/current-user.decorator.js';
import { RequirePermissions } from '#modules/identity/guards/require-permissions.decorator.js';
import { toBankActor } from '../bank-actor.js';
import { QuestionLifecycleService } from './question-lifecycle.service.js';
import { QuestionService } from './question.service.js';

@ApiTags('bank')
@ApiCookieAuth()
@Controller('bank/questions')
export class QuestionController {
  constructor(
    private readonly questions: QuestionService,
    private readonly lifecycle: QuestionLifecycleService,
  ) {}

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

  @Get('duplicates')
  @RequirePermissions(PERMISSIONS.BANK_READ)
  @ApiOperation({ summary: 'Readable questions with the same normalized stem (warning only)' })
  @ApiZodQuery(questionDuplicatesQuerySchema)
  findDuplicates(
    @CurrentUser() user: SessionUser,
    @Query({ schema: questionDuplicatesQuerySchema }) query: QuestionDuplicatesQuery,
  ): Promise<QuestionDuplicates> {
    return this.questions.findDuplicates(query, toBankActor(user));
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

  @Post(':id/publish')
  @HttpCode(HttpStatus.OK)
  @RequirePermissions(PERMISSIONS.BANK_WRITE)
  @ApiOperation({ summary: 'Personal/center draft → approved (ready to use), by its author' })
  @ApiConflictResponse({ description: 'BANK_INVALID_TRANSITION' })
  publishQuestion(
    @CurrentUser() user: SessionUser,
    @Param('id', ParseUUIDPipe) questionId: string,
  ): Promise<QuestionDetail> {
    return this.lifecycle.transition(questionId, LIFECYCLE_ACTIONS.PUBLISH, toBankActor(user));
  }

  @Post(':id/submit-review')
  @HttpCode(HttpStatus.OK)
  @RequirePermissions(PERMISSIONS.BANK_WRITE)
  @ApiOperation({ summary: 'Move to the system layer and wait for review' })
  @ApiConflictResponse({ description: 'BANK_INVALID_TRANSITION' })
  submitQuestionForReview(
    @CurrentUser() user: SessionUser,
    @Param('id', ParseUUIDPipe) questionId: string,
  ): Promise<QuestionDetail> {
    return this.lifecycle.transition(questionId, LIFECYCLE_ACTIONS.SUBMIT_REVIEW, toBankActor(user));
  }

  @Post(':id/approve')
  @HttpCode(HttpStatus.OK)
  @RequirePermissions(PERMISSIONS.BANK_REVIEW)
  @ApiOperation({ summary: 'Approve a system question under review' })
  @ApiZodBody(questionApproveInputSchema)
  @ApiConflictResponse({ description: 'BANK_INVALID_TRANSITION' })
  approveQuestion(
    @CurrentUser() user: SessionUser,
    @Param('id', ParseUUIDPipe) questionId: string,
    @Body({ schema: questionApproveInputSchema }) body: QuestionApproveInput,
  ): Promise<QuestionDetail> {
    return this.lifecycle.transition(
      questionId,
      LIFECYCLE_ACTIONS.APPROVE,
      toBankActor(user),
      body.note || null,
    );
  }

  @Post(':id/reject')
  @HttpCode(HttpStatus.OK)
  @RequirePermissions(PERMISSIONS.BANK_REVIEW)
  @ApiOperation({ summary: 'Return a system question to its author as draft (note required)' })
  @ApiZodBody(questionRejectInputSchema)
  @ApiConflictResponse({ description: 'BANK_INVALID_TRANSITION' })
  rejectQuestion(
    @CurrentUser() user: SessionUser,
    @Param('id', ParseUUIDPipe) questionId: string,
    @Body({ schema: questionRejectInputSchema }) body: QuestionRejectInput,
  ): Promise<QuestionDetail> {
    return this.lifecycle.transition(questionId, LIFECYCLE_ACTIONS.REJECT, toBankActor(user), body.note);
  }

  @Post(':id/archive')
  @HttpCode(HttpStatus.OK)
  @RequirePermissions(PERMISSIONS.BANK_WRITE)
  @ApiOperation({ summary: 'Approved → archived (hidden from new exams)' })
  @ApiConflictResponse({ description: 'BANK_INVALID_TRANSITION' })
  archiveQuestion(
    @CurrentUser() user: SessionUser,
    @Param('id', ParseUUIDPipe) questionId: string,
  ): Promise<QuestionDetail> {
    return this.lifecycle.transition(questionId, LIFECYCLE_ACTIONS.ARCHIVE, toBankActor(user));
  }

  @Post(':id/unarchive')
  @HttpCode(HttpStatus.OK)
  @RequirePermissions(PERMISSIONS.BANK_WRITE)
  @ApiOperation({ summary: 'Archived → approved' })
  @ApiConflictResponse({ description: 'BANK_INVALID_TRANSITION' })
  unarchiveQuestion(
    @CurrentUser() user: SessionUser,
    @Param('id', ParseUUIDPipe) questionId: string,
  ): Promise<QuestionDetail> {
    return this.lifecycle.transition(questionId, LIFECYCLE_ACTIONS.UNARCHIVE, toBankActor(user));
  }
}
