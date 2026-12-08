import { Inject, Injectable } from '@nestjs/common';
import { AUDIT_ACTIONS } from '@educational-arena/shared';
import { CLOCK_PORT, type ClockPort } from '#platform/clock/clock.port.js';
import { TRANSACTION_PORT, type TransactionPort } from '#platform/database/transaction.port.js';
import { AUDIT_PORT, type AuditPort } from '#modules/audit/ports/audit.port.js';
import { APP_SETTINGS, type AppSettingsPort } from './ports/app-settings.port.js';

export type UpdateSettingInput = {
  actorUserId: string | null;
  key: string;
  value: unknown;
  requestId?: string | null;
};

@Injectable()
export class SettingsService {
  constructor(
    @Inject(APP_SETTINGS) private readonly settings: AppSettingsPort,
    @Inject(AUDIT_PORT) private readonly audit: AuditPort,
    @Inject(TRANSACTION_PORT) private readonly tx: TransactionPort,
    @Inject(CLOCK_PORT) private readonly clock: ClockPort,
  ) {}

  async update(input: UpdateSettingInput): Promise<void> {
    await this.tx.run(async () => {
      const stored = await this.settings.getStored(input.key);
      const before = stored.found ? stored.value : null;
      await this.settings.set(input.key, input.value);
      await this.audit.record({
        occurredAt: this.clock.now(),
        actorUserId: input.actorUserId,
        actionCode: AUDIT_ACTIONS.SETTINGS_UPDATE,
        entityType: 'app_setting',
        entityId: input.key,
        before,
        after: input.value,
        requestId: input.requestId ?? null,
      });
    });
  }
}
