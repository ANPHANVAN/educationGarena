import { describe, expect, it, vi } from 'vitest';
import { PrismaTransactionAdapter } from './prisma-transaction.adapter.js';
import type { PrismaService } from './prisma.service.js';
import { getTx } from './tx-context.js';

describe('PrismaTransactionAdapter', () => {
  it('runs work inside ALS so getTx() is defined', async () => {
    const txClient = { __tag: 'tx' };
    const $transaction = vi.fn(async (fn: (tx: unknown) => Promise<unknown>) =>
      fn(txClient),
    );
    const prisma = { $transaction } as unknown as PrismaService;

    const adapter = new PrismaTransactionAdapter(prisma);
    let seen: unknown;

    const result = await adapter.run(async () => {
      seen = getTx();
      return 42;
    });

    expect(result).toBe(42);
    expect(seen).toBe(txClient);
    expect($transaction).toHaveBeenCalledTimes(1);
  });

  it('nested run joins existing tx without opening another $transaction', async () => {
    const txClient = { __tag: 'tx' };
    const $transaction = vi.fn(async (fn: (tx: unknown) => Promise<unknown>) =>
      fn(txClient),
    );
    const prisma = { $transaction } as unknown as PrismaService;

    const adapter = new PrismaTransactionAdapter(prisma);

    await adapter.run(async () => {
      expect(getTx()).toBe(txClient);
      await adapter.run(async () => {
        expect(getTx()).toBe(txClient);
      });
    });

    expect($transaction).toHaveBeenCalledTimes(1);
  });
});

