import { describe, expect, it } from 'vitest';
import {
  APP_SETTING_DEFAULTS,
  APP_SETTING_KEYS,
} from '@educational-arena/shared';
import { PrismaAppSettingsRepository } from './prisma-app-settings.repository.js';
import type { PrismaService } from '../../../platform/database/prisma.service.js';

describe('PrismaAppSettingsRepository', () => {
  it('returns seeded-style default when row is missing', async () => {
    const prisma = {
      appSetting: {
        findUnique: async () => null,
      },
    } as unknown as PrismaService;

    const repo = new PrismaAppSettingsRepository(prisma);
    await expect(repo.get(APP_SETTING_KEYS.PAYWALL_ENABLED)).resolves.toBe(
      APP_SETTING_DEFAULTS[APP_SETTING_KEYS.PAYWALL_ENABLED],
    );
  });

  it('returns stored JSON value when row exists', async () => {
    const prisma = {
      appSetting: {
        findUnique: async () => ({ key: 'paywall.enabled', value: true }),
      },
    } as unknown as PrismaService;

    const repo = new PrismaAppSettingsRepository(prisma);
    await expect(repo.get(APP_SETTING_KEYS.PAYWALL_ENABLED)).resolves.toBe(true);
  });

  it('getOrDefault falls back to caller default for unknown keys', async () => {
    const prisma = {
      appSetting: {
        findUnique: async () => null,
      },
    } as unknown as PrismaService;

    const repo = new PrismaAppSettingsRepository(prisma);
    await expect(repo.getOrDefault('unknown.flag', 'fallback')).resolves.toBe(
      'fallback',
    );
  });
});
