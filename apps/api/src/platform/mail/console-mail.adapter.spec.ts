import type { LoggerService } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import { ConsoleMailAdapter } from './console-mail.adapter.js';

describe('ConsoleMailAdapter', () => {
  it('logs recipient, subject, and body length without throwing', async () => {
    const entries: unknown[] = [];
    const logger: LoggerService = {
      log(message: unknown) {
        entries.push(message);
      },
      error() {},
      warn() {},
    };

    const adapter = new ConsoleMailAdapter(logger);
    await expect(
      adapter.send({
        to: 'teacher@demo.local',
        subject: 'Reset password',
        text: 'secret-token',
      }),
    ).resolves.toBeUndefined();

    expect(entries).toEqual([
      {
        msg: 'mail.send',
        to: 'teacher@demo.local',
        subject: 'Reset password',
        bodyLength: 'secret-token'.length,
      },
    ]);
  });
});
