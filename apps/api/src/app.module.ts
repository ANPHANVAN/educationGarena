import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { HealthModule } from './platform/health/health.module.js';
import { IdentityModule } from './modules/identity/identity.module.js';
import { PrismaModule } from './platform/database/prisma.module.js';
import { TaxonomyModule } from './modules/taxonomy/taxonomy.module.js';

@Module({
  imports: [PrismaModule, HealthModule, IdentityModule, TaxonomyModule],
  controllers: [AppController],
})
export class AppModule {}
