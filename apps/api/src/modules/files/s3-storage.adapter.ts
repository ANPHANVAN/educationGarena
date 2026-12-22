import type { LoggerService } from '@nestjs/common';
import {
  CreateBucketCommand,
  DeleteObjectCommand,
  GetObjectCommand,
  HeadBucketCommand,
  NoSuchKey,
  PutObjectCommand,
  type S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import type {
  PutObjectInput,
  StoragePort,
  StoredObjectBody,
  StoredObjectRef,
} from './ports/storage.port.js';

/** Adapter: StoragePort → any S3-compatible store (MinIO in dev) through AWS SDK v3. */
export class S3StorageAdapter implements StoragePort {
  constructor(
    private readonly client: S3Client,
    private readonly bucket: string,
    private readonly logger: LoggerService,
  ) {}

  /** Dev convenience: create the bucket on boot so a fresh MinIO volume works without manual steps. */
  async ensureBucket(): Promise<void> {
    try {
      await this.client.send(new HeadBucketCommand({ Bucket: this.bucket }));
    } catch {
      await this.client.send(new CreateBucketCommand({ Bucket: this.bucket }));
      this.logger.log(
        { msg: 'storage.bucket_created', bucket: this.bucket },
        S3StorageAdapter.name,
      );
    }
  }

  async put(input: PutObjectInput): Promise<StoredObjectRef> {
    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: input.key,
        Body: input.body,
        ContentType: input.contentType,
      }),
    );
    return { bucket: this.bucket, key: input.key };
  }

  async get(key: string): Promise<StoredObjectBody | null> {
    try {
      const object = await this.client.send(
        new GetObjectCommand({ Bucket: this.bucket, Key: key }),
      );
      if (!object.Body) return null;
      return {
        body: Buffer.from(await object.Body.transformToByteArray()),
        contentType: object.ContentType ?? 'application/octet-stream',
      };
    } catch (error) {
      if (error instanceof NoSuchKey) return null;
      throw error;
    }
  }

  async delete(key: string): Promise<void> {
    await this.client.send(
      new DeleteObjectCommand({ Bucket: this.bucket, Key: key }),
    );
  }

  presignGet(key: string, ttlSeconds: number): Promise<string> {
    return getSignedUrl(
      this.client,
      new GetObjectCommand({ Bucket: this.bucket, Key: key }),
      {
        expiresIn: ttlSeconds,
      },
    );
  }
}
