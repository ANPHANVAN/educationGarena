import { Module } from '@nestjs/common';
import { TaxonomyModule } from '#modules/taxonomy/taxonomy.module.js';
import { BankLookupController } from './lookups/bank-lookup.controller.js';
import { BankLookupService } from './lookups/bank-lookup.service.js';
import { PrismaQuestionRepository } from './persistence/prisma-question.repository.js';
import { QUESTION_REPOSITORY } from './ports/question.repository.js';
import { QuestionController } from './questions/question.controller.js';
import { QuestionFactory } from './questions/question.factory.js';
import { QuestionService } from './questions/question.service.js';

@Module({
  imports: [TaxonomyModule],
  controllers: [BankLookupController, QuestionController],
  providers: [
    BankLookupService,
    QuestionFactory,
    QuestionService,
    { provide: QUESTION_REPOSITORY, useClass: PrismaQuestionRepository },
  ],
})
export class BankModule {}
