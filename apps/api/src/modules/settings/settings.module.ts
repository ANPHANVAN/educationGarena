import { Global, Module } from '@nestjs/common';
import { APP_SETTINGS } from './ports/app-settings.port.js';
import { PrismaAppSettingsRepository } from './persistence/prisma-app-settings.repository.js';

@Global()
@Module({
  providers: [
    { provide: APP_SETTINGS, useClass: PrismaAppSettingsRepository },
  ],
  exports: [APP_SETTINGS],
})
export class SettingsModule {}
