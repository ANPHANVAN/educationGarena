import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AuditModule } from '#modules/audit/audit.module.js';
import { BankModule } from '#modules/bank/bank.module.js';
import { BlueprintModule } from '#modules/blueprint/blueprint.module.js';
import { DeliveryModule } from '#modules/delivery/delivery.module.js';
import { EntitlementModule } from '#modules/entitlement/entitlement.module.js';
import { ExamModule } from '#modules/exam/exam.module.js';
import { FilesModule } from '#modules/files/files.module.js';
import { IdentityModule } from '#modules/identity/identity.module.js';
import { ResultModule } from '#modules/result/result.module.js';
import { SettingsModule } from '#modules/settings/settings.module.js';
import { TaxonomyModule } from '#modules/taxonomy/taxonomy.module.js';
import { ClockModule } from '#platform/clock/clock.module.js';
import { AppConfigModule } from '#platform/config/config.module.js';
import { PrismaModule } from '#platform/database/prisma.module.js';
import { ErrorsModule } from '#platform/errors/errors.module.js';
import { HealthModule } from '#platform/health/health.module.js';
import { LoggingModule } from '#platform/logging/logging.module.js';
import { MailModule } from '#platform/mail/mail.module.js';
import { RedisModule } from '#platform/redis/redis.module.js';
import { createObserveModule } from '@nestjs/observe';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    ObserveModule.forRoot({
      appKey: process.env.OBSERVE_APP_KEY,
      appSecret: process.env.OBSERVE_APP_SECRET,
      serviceId: 'educationarena',
    }),
    AppConfigModule,
    LoggingModule,
    ErrorsModule,
    PrismaModule,
    RedisModule,
    ClockModule,
    MailModule,
    AuditModule,
    SettingsModule,
    HealthModule,
    IdentityModule,
    TaxonomyModule,
    BankModule,
    BlueprintModule,
    ExamModule,
    DeliveryModule,
    ResultModule,
    FilesModule,
    EntitlementModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
