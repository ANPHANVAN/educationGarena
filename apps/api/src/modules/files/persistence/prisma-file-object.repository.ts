import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { PrismaService } from '#platform/database/prisma.service.js';
import { getTx } from '#platform/database/tx-context.js';
import type {
  AttachmentTarget,
  FileObjectDraft,
  FileObjectRepository,
} from '../ports/file-object.repository.js';

/** Adapter: FileObjectRepository → Prisma `file_objects` + `file_attachments`. */
@Injectable()
export class PrismaFileObjectRepository implements FileObjectRepository {
  constructor(private readonly prisma: PrismaService) {}

  private db(): PrismaService | Prisma.TransactionClient {
    return getTx() ?? this.prisma;
  }

  async create(file: FileObjectDraft): Promise<string> {
    const created = await this.db().fileObject.create({
      data: {
        bucket: file.bucket,
        objectKey: file.objectKey,
        mime: file.mime,
        sizeBytes: BigInt(file.sizeBytes),
        checksum: file.checksum,
      },
      select: { id: true },
    });
    return created.id;
  }

  async findObjectKeys(
    fileIds: readonly string[],
  ): Promise<Map<string, string>> {
    if (fileIds.length === 0) return new Map();
    const rows = await this.db().fileObject.findMany({
      where: { id: { in: [...fileIds] }, deletedAt: null },
      select: { id: true, objectKey: true },
    });
    return new Map(rows.map((row) => [row.id, row.objectKey]));
  }

  async replaceAttachments(
    target: AttachmentTarget,
    fileIds: readonly string[],
  ): Promise<void> {
    const db = this.db();
    await db.fileAttachment.deleteMany({ where: target });
    if (fileIds.length === 0) return;
    await db.fileAttachment.createMany({
      data: fileIds.map((fileId, position) => ({
        ...target,
        fileId,
        position,
      })),
    });
  }

  async listAttachedFileIds(target: AttachmentTarget): Promise<string[]> {
    const rows = await this.db().fileAttachment.findMany({
      where: target,
      orderBy: { position: 'asc' },
      select: { fileId: true },
    });
    return rows.map((row) => row.fileId);
  }
}
