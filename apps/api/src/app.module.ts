import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { IdentityModule } from '#modules/identity/identity.module.js';
import { SettingsModule } from '#modules/settings/settings.module.js';
import { TaxonomyModule } from '#modules/taxonomy/taxonomy.module.js';
import { ClockModule } from '#platform/clock/clock.module.js';
import { AppConfigModule } from '#platform/config/config.module.js';
import { PrismaModule } from '#platform/database/prisma.module.js';
import { ErrorsModule } from '#platform/errors/errors.module.js';
import { HealthModule } from '#platform/health/health.module.js';
import { LoggingModule } from '#platform/logging/logging.module.js';

@Module({
  imports: [
    AppConfigModule,
    LoggingModule,
    ErrorsModule,
    PrismaModule,
    ClockModule,
    SettingsModule,
    HealthModule,
    IdentityModule,
    TaxonomyModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
