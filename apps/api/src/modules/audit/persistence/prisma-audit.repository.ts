import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '#platform/database/prisma.service.js';
import { getTx } from '#platform/database/tx-context.js';
import type { AuditEntry, AuditPort } from '../ports/audit.port.js';

function jsonOrNull(value: unknown): Prisma.InputJsonValue | typeof Prisma.DbNull {
  if (value === undefined || value === null) return Prisma.DbNull;
  return value as Prisma.InputJsonValue;
}

/**
 * Adapter: AuditPort → Prisma `audit_logs` (append-only).
 */
@Injectable()
export class PrismaAuditRepository implements AuditPort {
  constructor(private readonly prisma: PrismaService) {}

  private db(): PrismaService | Prisma.TransactionClient {
    return getTx() ?? this.prisma;
  }

  async record(entry: AuditEntry): Promise<void> {
    await this.db().auditLog.create({
      data: {
        occurredAt: entry.occurredAt,
        actorUserId: entry.actorUserId,
        actionCode: entry.actionCode,
        entityType: entry.entityType,
        entityId: entry.entityId,
        before: jsonOrNull(entry.before),
        after: jsonOrNull(entry.after),
        requestId: entry.requestId ?? null,
      },
    });
  }
}
