import { AsyncLocalStorage } from 'node:async_hooks';
import type { Prisma } from '@prisma/client';

type TxClient = Prisma.TransactionClient;

const txStorage = new AsyncLocalStorage<TxClient>();

export function runWithTx<T>(tx: TxClient, work: () => Promise<T>): Promise<T> {
  return txStorage.run(tx, work);
}

export function getTx(): TxClient | undefined {
  return txStorage.getStore();
}
