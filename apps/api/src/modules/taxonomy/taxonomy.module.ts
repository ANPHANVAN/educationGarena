import { Module } from '@nestjs/common';
import { IdentityModule } from '#modules/identity/identity.module.js';
import { PrismaTopicRepository } from './persistence/prisma-topic.repository.js';
import { TOPIC_REPOSITORY } from './ports/topic.repository.js';
import { TaxonomyController } from './taxonomy.controller.js';
import { TaxonomyService } from './taxonomy.service.js';

@Module({
  imports: [IdentityModule],
  controllers: [TaxonomyController],
  providers: [
    TaxonomyService,
    { provide: TOPIC_REPOSITORY, useClass: PrismaTopicRepository },
  ],
  exports: [TaxonomyService],
})
export class TaxonomyModule {}
