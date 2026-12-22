import { Global, Module, type LoggerService } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { S3Client } from '@aws-sdk/client-s3';
import type { EnvConfig } from '#platform/config/env.schema.js';
import { LOGGER } from '#platform/logging/logger.token.js';
import { FileController } from './file.controller.js';
import { FileService } from './file.service.js';
import { LoggingStorageAdapter } from './logging-storage.adapter.js';
import { PrismaFileObjectRepository } from './persistence/prisma-file-object.repository.js';
import { FILE_OBJECT_REPOSITORY } from './ports/file-object.repository.js';
import { STORAGE_PORT, type StoragePort } from './ports/storage.port.js';
import { S3StorageAdapter } from './s3-storage.adapter.js';

async function createStorageAdapter(
  config: ConfigService<EnvConfig, true>,
  logger: LoggerService,
): Promise<StoragePort> {
  const endpoint = config.get('S3_ENDPOINT', { infer: true });
  const accessKeyId = config.get('S3_ACCESS_KEY', { infer: true });
  const secretAccessKey = config.get('S3_SECRET_KEY', { infer: true });
  if (!endpoint || !accessKeyId || !secretAccessKey) {
    logger.log({ msg: 'storage.driver', driver: 'logging' }, 'FilesModule');
    return new LoggingStorageAdapter(logger);
  }

  const bucket = config.get('S3_BUCKET', { infer: true });
  const client = new S3Client({
    endpoint,
    region: config.get('S3_REGION', { infer: true }),
    forcePathStyle: config.get('S3_FORCE_PATH_STYLE', { infer: true }),
    credentials: { accessKeyId, secretAccessKey },
  });
  const adapter = new S3StorageAdapter(client, bucket, logger);
  await adapter.ensureBucket();
  logger.log(
    { msg: 'storage.driver', driver: 's3', endpoint, bucket },
    'FilesModule',
  );
  return adapter;
}

@Global()
@Module({
  controllers: [FileController],
  providers: [
    {
      provide: STORAGE_PORT,
      inject: [ConfigService, LOGGER],
      useFactory: createStorageAdapter,
    },
    { provide: FILE_OBJECT_REPOSITORY, useClass: PrismaFileObjectRepository },
    FileService,
  ],
  exports: [STORAGE_PORT, FileService],
})
export class FilesModule {}
