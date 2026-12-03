import type { LoggerService } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import { LoggingStorageAdapter } from './logging-storage.adapter.js';

describe('LoggingStorageAdapter', () => {
  it('logs each operation and returns log-only sentinels', async () => {
    const entries: unknown[] = [];
    const logger: LoggerService = {
      log(message: unknown) {
        entries.push(message);
      },
      error() {},
      warn() {},
    };
    const adapter = new LoggingStorageAdapter(logger);
    const body = Buffer.from('png-bytes');

    await expect(
      adapter.put({ key: 'stimuli/demo.png', body, contentType: 'image/png' }),
    ).resolves.toEqual({
      bucket: 'educational-arena',
      key: 'stimuli/demo.png',
    });

    await expect(adapter.get('stimuli/demo.png')).resolves.toBeNull();
    await expect(adapter.delete('stimuli/demo.png')).resolves.toBeUndefined();
    await expect(adapter.presignGet('stimuli/demo.png', 60)).resolves.toBe(
      'log-only://educational-arena/stimuli/demo.png',
    );

    expect(entries).toEqual([
      {
        msg: 'storage.put',
        bucket: 'educational-arena',
        key: 'stimuli/demo.png',
        contentType: 'image/png',
        byteLength: body.byteLength,
      },
      {
        msg: 'storage.get',
        bucket: 'educational-arena',
        key: 'stimuli/demo.png',
        hit: false,
      },
      {
        msg: 'storage.delete',
        bucket: 'educational-arena',
        key: 'stimuli/demo.png',
      },
      {
        msg: 'storage.presignGet',
        bucket: 'educational-arena',
        key: 'stimuli/demo.png',
        ttlSeconds: 60,
        url: 'log-only://educational-arena/stimuli/demo.png',
      },
    ]);
  });
});
