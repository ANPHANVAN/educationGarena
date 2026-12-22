import { Module } from '@nestjs/common';
import { TaxonomyModule } from '#modules/taxonomy/taxonomy.module.js';
import { BankLookupController } from './lookups/bank-lookup.controller.js';
import { BankLookupService } from './lookups/bank-lookup.service.js';
import { PrismaQuestionRepository } from './persistence/prisma-question.repository.js';
import { QUESTION_REPOSITORY } from './ports/question.repository.js';
import { QuestionLifecycleService } from './questions/question-lifecycle.service.js';
import { QuestionController } from './questions/question.controller.js';
import { QuestionFactory } from './questions/question.factory.js';
import { QuestionService } from './questions/question.service.js';
import { ReviewQueueController } from './questions/review-queue.controller.js';

@Module({
  imports: [TaxonomyModule],
  controllers: [BankLookupController, ReviewQueueController, QuestionController],
  providers: [
    BankLookupService,
    QuestionFactory,
    QuestionService,
    QuestionLifecycleService,
    { provide: QUESTION_REPOSITORY, useClass: PrismaQuestionRepository },
  ],
})
export class BankModule {}
