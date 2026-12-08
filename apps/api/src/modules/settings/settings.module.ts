import { Global, Module } from '@nestjs/common';
import { APP_SETTINGS } from './ports/app-settings.port.js';
import { PrismaAppSettingsRepository } from './persistence/prisma-app-settings.repository.js';
import { SettingsService } from './settings.service.js';

@Global()
@Module({
  providers: [
    SettingsService,
    { provide: APP_SETTINGS, useClass: PrismaAppSettingsRepository },
  ],
  exports: [APP_SETTINGS, SettingsService],
})
export class SettingsModule {}
