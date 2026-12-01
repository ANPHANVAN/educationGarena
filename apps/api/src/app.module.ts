import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { HealthModule } from './health/health.module.js';
import { IdentityModule } from './identity/identity.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { TaxonomyModule } from './taxonomy/taxonomy.module.js';

@Module({
  imports: [PrismaModule, HealthModule, IdentityModule, TaxonomyModule],
  controllers: [AppController],
})
export class AppModule {}
