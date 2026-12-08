import { describe, expect, it } from 'vitest';
import { Prisma } from '@prisma/client';
import { PrismaAuditRepository } from './prisma-audit.repository.js';
import type { PrismaService } from '#platform/database/prisma.service.js';

describe('PrismaAuditRepository', () => {
  it('inserts a row when the actor is the system', async () => {
    const created: unknown[] = [];
    const prisma = {
      auditLog: {
        create: async (args: { data: unknown }) => {
          created.push(args.data);
        },
      },
    } as unknown as PrismaService;

    const repo = new PrismaAuditRepository(prisma);
    const occurredAt = new Date('2026-12-07T00:00:00.000Z');
    await repo.record({
      occurredAt,
      actorUserId: null,
      actionCode: 'settings.update',
      entityType: 'app_setting',
      entityId: 'paywall.enabled',
      before: null,
      after: true,
      requestId: null,
    });

    expect(created).toEqual([
      {
        occurredAt,
        actorUserId: null,
        actionCode: 'settings.update',
        entityType: 'app_setting',
        entityId: 'paywall.enabled',
        before: Prisma.DbNull,
        after: true,
        requestId: null,
      },
    ]);
  });
});
