import { Injectable } from '@nestjs/common';
import { PrismaService } from './prisma.service.js';
import type { TransactionPort } from './transaction.port.js';
import { getTx, runWithTx } from './tx-context.js';

@Injectable()
export class PrismaTransactionAdapter implements TransactionPort {
  constructor(private readonly prisma: PrismaService) {}

  run<T>(work: () => Promise<T>): Promise<T> {
    const existing = getTx();
    if (existing) {
      return work();
    }

    return this.prisma.$transaction((tx) => runWithTx(tx, work));
  }
}
