import { Global, Module } from '@nestjs/common';
import { PrismaTransactionAdapter } from './prisma-transaction.adapter.js';
import { PrismaService } from './prisma.service.js';
import { TRANSACTION_PORT } from './transaction.port.js';

@Global()
@Module({
  providers: [
    PrismaService,
    { provide: TRANSACTION_PORT, useClass: PrismaTransactionAdapter },
  ],
  exports: [PrismaService, TRANSACTION_PORT],
})
export class PrismaModule {}
