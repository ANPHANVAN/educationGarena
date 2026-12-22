import { Module } from '@nestjs/common';
import { TaxonomyModule } from '#modules/taxonomy/taxonomy.module.js';
import { InventoryController } from './inventory/inventory.controller.js';
import { InventoryService } from './inventory/inventory.service.js';
import { BankLookupController } from './lookups/bank-lookup.controller.js';
import { BankLookupService } from './lookups/bank-lookup.service.js';
import { PrismaInventoryReader } from './persistence/prisma-inventory.reader.js';
import { PrismaQuestionRepository } from './persistence/prisma-question.repository.js';
import { PrismaStimulusRepository } from './persistence/prisma-stimulus.repository.js';
import { INVENTORY_READER } from './ports/inventory.reader.js';
import { QUESTION_REPOSITORY } from './ports/question.repository.js';
import { STIMULUS_REPOSITORY } from './ports/stimulus.repository.js';
import { QuestionLifecycleService } from './questions/question-lifecycle.service.js';
import { QuestionController } from './questions/question.controller.js';
import { QuestionFactory } from './questions/question.factory.js';
import { QuestionService } from './questions/question.service.js';
import { ReviewQueueController } from './questions/review-queue.controller.js';
import { StimulusController } from './stimuli/stimulus.controller.js';
import { StimulusService } from './stimuli/stimulus.service.js';

@Module({
  imports: [TaxonomyModule],
  controllers: [
    BankLookupController,
    ReviewQueueController,
    QuestionController,
    StimulusController,
    InventoryController,
  ],
  providers: [
    BankLookupService,
    QuestionFactory,
    QuestionService,
    QuestionLifecycleService,
    StimulusService,
    InventoryService,
    { provide: INVENTORY_READER, useClass: PrismaInventoryReader },
    { provide: QUESTION_REPOSITORY, useClass: PrismaQuestionRepository },
    { provide: STIMULUS_REPOSITORY, useClass: PrismaStimulusRepository },
  ],
  exports: [InventoryService],
})
export class BankModule {}
