import { Inject, Injectable, type LoggerService } from '@nestjs/common';
import { LOGGER } from '#platform/logging/logger.token.js';
import type {
  PutObjectInput,
  StoragePort,
  StoredObjectBody,
  StoredObjectRef,
} from './ports/storage.port.js';

/**
 * Dev log-only bucket. The MinIO adapter should read MINIO_BUCKET instead.
 */
const LOG_ONLY_BUCKET = 'educational-arena';

/**
 * Adapter: dev storage driver. Logs the operation and stores nothing.
 * Swap for a MinIO/S3 adapter later without changing call-sites.
 */
@Injectable()
export class LoggingStorageAdapter implements StoragePort {
  constructor(@Inject(LOGGER) private readonly logger: LoggerService) {}

  async put(input: PutObjectInput): Promise<StoredObjectRef> {
    this.logger.log(
      {
        msg: 'storage.put',
        bucket: LOG_ONLY_BUCKET,
        key: input.key,
        contentType: input.contentType,
        byteLength: input.body.byteLength,
      },
      LoggingStorageAdapter.name,
    );
    return { bucket: LOG_ONLY_BUCKET, key: input.key };
  }

  async get(key: string): Promise<StoredObjectBody | null> {
    this.logger.log(
      { msg: 'storage.get', bucket: LOG_ONLY_BUCKET, key, hit: false },
      LoggingStorageAdapter.name,
    );
    return null;
  }

  async delete(key: string): Promise<void> {
    this.logger.log(
      { msg: 'storage.delete', bucket: LOG_ONLY_BUCKET, key },
      LoggingStorageAdapter.name,
    );
  }

  async presignGet(key: string, ttlSeconds: number): Promise<string> {
    const url = `log-only://${LOG_ONLY_BUCKET}/${key}`;
    this.logger.log(
      {
        msg: 'storage.presignGet',
        bucket: LOG_ONLY_BUCKET,
        key,
        ttlSeconds,
        url,
      },
      LoggingStorageAdapter.name,
    );
    return url;
  }
}
