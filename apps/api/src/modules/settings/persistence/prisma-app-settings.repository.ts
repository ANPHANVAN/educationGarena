import { Injectable } from '@nestjs/common';
import {
  APP_SETTING_DEFAULTS,
  type AppSettingKey,
} from '@educational-arena/shared';
import { PrismaService } from '../../../platform/database/prisma.service.js';
import type { AppSettingsPort } from '../ports/app-settings.port.js';

/**
 * Adapter: AppSettingsPort → Prisma `app_settings`.
 */
@Injectable()
export class PrismaAppSettingsRepository implements AppSettingsPort {
  constructor(private readonly prisma: PrismaService) {}

  async get<T = unknown>(key: string): Promise<T | null> {
    const row = await this.prisma.appSetting.findUnique({ where: { key } });
    if (!row) {
      if (key in APP_SETTING_DEFAULTS) {
        return APP_SETTING_DEFAULTS[key as AppSettingKey] as T;
      }
      return null;
    }
    return row.value as T;
  }

  async getOrDefault<T>(key: string, defaultValue: T): Promise<T> {
    const value = await this.get<T>(key);
    return value ?? defaultValue;
  }
}
