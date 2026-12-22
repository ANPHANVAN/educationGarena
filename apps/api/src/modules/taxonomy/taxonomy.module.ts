import { Module } from '@nestjs/common';
import { PrismaClassificationRepository } from './persistence/prisma-classification.repository.js';
import { PrismaTopicRepository } from './persistence/prisma-topic.repository.js';
import { CLASSIFICATION_REPOSITORY } from './ports/classification.repository.js';
import { TOPIC_REPOSITORY } from './ports/topic.repository.js';
import { TaxonomyController } from './taxonomy.controller.js';
import { TaxonomyService } from './taxonomy.service.js';

@Module({
  controllers: [TaxonomyController],
  providers: [
    TaxonomyService,
    { provide: TOPIC_REPOSITORY, useClass: PrismaTopicRepository },
    { provide: CLASSIFICATION_REPOSITORY, useClass: PrismaClassificationRepository },
  ],
  exports: [TaxonomyService],
})
export class TaxonomyModule {}
