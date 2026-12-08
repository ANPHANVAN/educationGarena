import { describe, expect, it } from 'vitest';
import { AUDIT_ACTIONS } from '@educational-arena/shared';
import type { ClockPort } from '#platform/clock/clock.port.js';
import type { TransactionPort } from '#platform/database/transaction.port.js';
import type { AuditEntry, AuditPort } from '#modules/audit/ports/audit.port.js';
import type { AppSettingsPort } from './ports/app-settings.port.js';
import { SettingsService } from './settings.service.js';

const now = new Date('2026-12-07T12:00:00.000Z');

function harness(stored: { found: false } | { found: true; value: unknown }) {
  const writes: unknown[] = [];
  const audits: AuditEntry[] = [];
  const settings: AppSettingsPort = {
    async get() {
      return null;
    },
    async getOrDefault(_key, fallback) {
      return fallback;
    },
    async getStored() {
      return stored;
    },
    async set(_key, value) {
      writes.push(value);
    },
  };
  const audit: AuditPort = {
    async record(entry) {
      audits.push(entry);
    },
  };
  const tx: TransactionPort = { run: (work) => work() };
  const clock: ClockPort = { now: () => now };
  return {
    writes,
    audits,
    service: new SettingsService(settings, audit, tx, clock),
  };
}

describe('SettingsService', () => {
  it('writes the new value and audits before/after', async () => {
    const { service, writes, audits } = harness({ found: true, value: false });

    await service.update({
      actorUserId: 'user-1',
      key: 'paywall.enabled',
      value: true,
      requestId: 'req-1',
    });

    expect(writes).toEqual([true]);
    expect(audits).toEqual([
      {
        occurredAt: now,
        actorUserId: 'user-1',
        actionCode: AUDIT_ACTIONS.SETTINGS_UPDATE,
        entityType: 'app_setting',
        entityId: 'paywall.enabled',
        before: false,
        after: true,
        requestId: 'req-1',
      },
    ]);
  });

  it('records a system actor when nobody is signed in', async () => {
    const { service, audits } = harness({ found: false });

    await service.update({
      actorUserId: null,
      key: 'paywall.enabled',
      value: false,
    });

    expect(audits[0]?.actorUserId).toBeNull();
    expect(audits[0]?.before).toBeNull();
    expect(audits[0]?.after).toBe(false);
  });
});
