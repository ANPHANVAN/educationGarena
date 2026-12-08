import { Injectable } from '@nestjs/common';
import {
  APP_SETTING_DEFAULTS,
  type AppSettingKey,
} from '@educational-arena/shared';
import type { Prisma } from '@prisma/client';
import { PrismaService } from '#platform/database/prisma.service.js';
import { getTx } from '#platform/database/tx-context.js';
import type { AppSettingsPort, StoredSetting } from '../ports/app-settings.port.js';

/**
 * Adapter: AppSettingsPort → Prisma `app_settings`.
 */
@Injectable()
export class PrismaAppSettingsRepository implements AppSettingsPort {
  constructor(private readonly prisma: PrismaService) {}

  private db(): PrismaService | Prisma.TransactionClient {
    return getTx() ?? this.prisma;
  }

  async get<T = unknown>(key: string): Promise<T | null> {
    const row = await this.db().appSetting.findUnique({ where: { key } });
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

  async getStored(key: string): Promise<StoredSetting> {
    const row = await this.db().appSetting.findUnique({ where: { key } });
    if (!row) return { found: false };
    return { found: true, value: row.value };
  }

  async set(key: string, value: unknown): Promise<void> {
    const json = value as Prisma.InputJsonValue;
    await this.db().appSetting.upsert({
      where: { key },
      create: { key, value: json },
      update: { value: json },
    });
  }
}
