import { Global, Module } from '@nestjs/common';
import { AUDIT_PORT } from './ports/audit.port.js';
import { PrismaAuditRepository } from './persistence/prisma-audit.repository.js';

@Global()
@Module({
  providers: [{ provide: AUDIT_PORT, useClass: PrismaAuditRepository }],
  exports: [AUDIT_PORT],
})
export class AuditModule {}
