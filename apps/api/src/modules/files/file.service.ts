import { createHash, randomUUID } from 'node:crypto';
import { Inject, Injectable, type LoggerService } from '@nestjs/common';
import {
  APP_SETTING_DEFAULTS,
  APP_SETTING_KEYS,
  type StoredImage,
} from '@educational-arena/shared';
import { CLOCK_PORT, type ClockPort } from '#platform/clock/clock.port.js';
import {
  TRANSACTION_PORT,
  type TransactionPort,
} from '#platform/database/transaction.port.js';
import { toFieldValidationError } from '#platform/errors/validation-error.js';
import { LOGGER } from '#platform/logging/logger.token.js';
import {
  APP_SETTINGS,
  type AppSettingsPort,
} from '#modules/settings/ports/app-settings.port.js';
import { detectImageType } from './image-type.js';
import {
  FILE_OBJECT_REPOSITORY,
  type AttachmentTarget,
  type FileObjectRepository,
} from './ports/file-object.repository.js';
import { STORAGE_PORT, type StoragePort } from './ports/storage.port.js';

/** Presigned GET lifetime; responses carrying image URLs are read soon after. */
export const IMAGE_URL_TTL_SECONDS = 10 * 60;

const BYTES_PER_MB = 1024 * 1024;

@Injectable()
export class FileService {
  constructor(
    @Inject(STORAGE_PORT) private readonly storage: StoragePort,
    @Inject(FILE_OBJECT_REPOSITORY)
    private readonly files: FileObjectRepository,
    @Inject(APP_SETTINGS) private readonly settings: AppSettingsPort,
    @Inject(TRANSACTION_PORT) private readonly tx: TransactionPort,
    @Inject(CLOCK_PORT) private readonly clock: ClockPort,
    @Inject(LOGGER) private readonly logger: LoggerService,
  ) {}

  /**
   * Stores the bytes, then records `file_objects`. The object is deleted again when the
   * database write fails, so storage never keeps a file Postgres does not know about.
   */
  async uploadImage(body: Buffer, entityType: string): Promise<StoredImage> {
    const imageType = detectImageType(body);
    if (!imageType) {
      throw toFieldValidationError({
        file: 'Chỉ nhận ảnh PNG, JPEG hoặc WebP',
      });
    }
    const maxBytes = await this.settings.getOrDefault(
      APP_SETTING_KEYS.FILES_IMAGE_MAX_BYTES,
      APP_SETTING_DEFAULTS[APP_SETTING_KEYS.FILES_IMAGE_MAX_BYTES],
    );
    if (body.byteLength > maxBytes) {
      throw toFieldValidationError({
        file: `Ảnh vượt quá ${Math.floor(maxBytes / BYTES_PER_MB)} MB`,
      });
    }

    const now = this.clock.now();
    const month = String(now.getUTCMonth() + 1).padStart(2, '0');
    const key = `${entityType}/${now.getUTCFullYear()}/${month}/${randomUUID()}.${imageType.extension}`;
    const stored = await this.storage.put({
      key,
      body,
      contentType: imageType.mime,
    });

    let fileId: string;
    try {
      fileId = await this.tx.run(() =>
        this.files.create({
          bucket: stored.bucket,
          objectKey: stored.key,
          mime: imageType.mime,
          sizeBytes: body.byteLength,
          checksum: createHash('sha256').update(body).digest('hex'),
        }),
      );
    } catch (error) {
      await this.storage.delete(stored.key).catch((deleteError: unknown) => {
        this.logger.error(
          {
            msg: 'storage.compensation_failed',
            key: stored.key,
            error: String(deleteError),
          },
          FileService.name,
        );
      });
      throw error;
    }
    return {
      fileId,
      url: await this.storage.presignGet(stored.key, IMAGE_URL_TTL_SECONDS),
    };
  }

  /** Ids among `fileIds` that are not live stored files. */
  async findUnknownFileIds(fileIds: readonly string[]): Promise<string[]> {
    const keys = await this.files.findObjectKeys(fileIds);
    return fileIds.filter((fileId) => !keys.has(fileId));
  }

  replaceAttachments(
    target: AttachmentTarget,
    fileIds: readonly string[],
  ): Promise<void> {
    return this.files.replaceAttachments(target, fileIds);
  }

  listAttachedFileIds(target: AttachmentTarget): Promise<string[]> {
    return this.files.listAttachedFileIds(target);
  }

  /** Short-lived URLs in the order of `fileIds`; files deleted since are left out. */
  async presignImages(fileIds: readonly string[]): Promise<StoredImage[]> {
    const keys = await this.files.findObjectKeys(fileIds);
    const images: StoredImage[] = [];
    for (const fileId of fileIds) {
      const key = keys.get(fileId);
      if (key)
        images.push({
          fileId,
          url: await this.storage.presignGet(key, IMAGE_URL_TTL_SECONDS),
        });
    }
    return images;
  }
}
