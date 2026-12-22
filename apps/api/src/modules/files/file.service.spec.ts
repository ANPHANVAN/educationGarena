import type { LoggerService } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import { APP_SETTING_KEYS, ERROR_CODES } from '@educational-arena/shared';
import { FakeClock } from '#platform/clock/fake-clock.js';
import type { TransactionPort } from '#platform/database/transaction.port.js';
import type { AppSettingsPort } from '#modules/settings/ports/app-settings.port.js';
import { FileService } from './file.service.js';
import type {
  AttachmentTarget,
  FileObjectDraft,
  FileObjectRepository,
} from './ports/file-object.repository.js';
import type { PutObjectInput, StoragePort } from './ports/storage.port.js';

const PNG_BYTES = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x01,
]);
const SVG_BYTES = Buffer.from(
  '<svg xmlns="http://www.w3.org/2000/svg"><script/></svg>',
);

class FakeStorage implements StoragePort {
  readonly objects = new Map<string, PutObjectInput>();
  async put(input: PutObjectInput) {
    this.objects.set(input.key, input);
    return { bucket: 'test-bucket', key: input.key };
  }
  async get() {
    return null;
  }
  async delete(key: string) {
    this.objects.delete(key);
  }
  async presignGet(key: string, ttlSeconds: number) {
    return `https://storage.test/${key}?ttl=${ttlSeconds}`;
  }
}

class FakeFileObjects implements FileObjectRepository {
  readonly rows = new Map<string, FileObjectDraft>();
  readonly attachments = new Map<string, string[]>();
  failNextCreate = false;

  async create(file: FileObjectDraft) {
    if (this.failNextCreate) throw new Error('database down');
    const id = `file-${this.rows.size + 1}`;
    this.rows.set(id, file);
    return id;
  }
  async findObjectKeys(fileIds: readonly string[]) {
    return new Map(
      fileIds.flatMap((fileId) => {
        const row = this.rows.get(fileId);
        return row ? [[fileId, row.objectKey] as const] : [];
      }),
    );
  }
  async replaceAttachments(
    target: AttachmentTarget,
    fileIds: readonly string[],
  ) {
    this.attachments.set(JSON.stringify(target), [...fileIds]);
  }
  async listAttachedFileIds(target: AttachmentTarget) {
    return this.attachments.get(JSON.stringify(target)) ?? [];
  }
}

function settingsWithMaxBytes(maxBytes: number | null): AppSettingsPort {
  return {
    get: async () => null,
    getOrDefault: async <T>(key: string, defaultValue: T) =>
      (key === APP_SETTING_KEYS.FILES_IMAGE_MAX_BYTES && maxBytes !== null
        ? maxBytes
        : defaultValue) as T,
    getStored: async () => ({ found: false }),
    set: async () => {},
  };
}

const silentLogger: LoggerService = { log() {}, error() {}, warn() {} };
const passThroughTx: TransactionPort = { run: (work) => work() };

function harness(maxBytes: number | null = null) {
  const storage = new FakeStorage();
  const files = new FakeFileObjects();
  const service = new FileService(
    storage,
    files,
    settingsWithMaxBytes(maxBytes),
    passThroughTx,
    new FakeClock(new Date('2026-03-05T08:00:00.000Z')),
    silentLogger,
  );
  return { storage, files, service };
}

describe('FileService.uploadImage', () => {
  it('stores a PNG under entity/yyyy/mm/uuid.png with its sha-256 and returns a presigned URL', async () => {
    const { storage, files, service } = harness();

    const image = await service.uploadImage(PNG_BYTES, 'question');

    const [key] = [...storage.objects.keys()];
    expect(key).toMatch(/^question\/2026\/03\/[0-9a-f-]{36}\.png$/);
    expect(storage.objects.get(key!)?.contentType).toBe('image/png');
    expect(files.rows.get(image.fileId)).toMatchObject({
      bucket: 'test-bucket',
      objectKey: key,
      mime: 'image/png',
      sizeBytes: PNG_BYTES.byteLength,
      checksum: expect.stringMatching(/^[0-9a-f]{64}$/),
    });
    expect(image.url).toBe(`https://storage.test/${key}?ttl=600`);
  });

  it('refuses SVG and other non-image bytes whatever the client claims', async () => {
    const { storage, service } = harness();

    await expect(
      service.uploadImage(SVG_BYTES, 'question'),
    ).rejects.toMatchObject({
      code: ERROR_CODES.VALIDATION,
      details: { fieldErrors: { file: 'Chỉ nhận ảnh PNG, JPEG hoặc WebP' } },
    });
    expect(storage.objects.size).toBe(0);
  });

  it('refuses an image above the configured size', async () => {
    const { storage, service } = harness(4);

    await expect(
      service.uploadImage(PNG_BYTES, 'question'),
    ).rejects.toMatchObject({
      details: {
        fieldErrors: { file: expect.stringContaining('Ảnh vượt quá') },
      },
    });
    expect(storage.objects.size).toBe(0);
  });

  it('deletes the stored object when recording it in the database fails', async () => {
    const { storage, files, service } = harness();
    files.failNextCreate = true;

    await expect(service.uploadImage(PNG_BYTES, 'question')).rejects.toThrow(
      'database down',
    );
    expect(storage.objects.size).toBe(0);
  });
});

describe('FileService.presignImages', () => {
  it('keeps the requested order and skips files that no longer exist', async () => {
    const { service } = harness();
    const first = await service.uploadImage(PNG_BYTES, 'question');
    const second = await service.uploadImage(PNG_BYTES, 'question');

    const images = await service.presignImages([
      second.fileId,
      'file-missing',
      first.fileId,
    ]);

    expect(images.map((image) => image.fileId)).toEqual([
      second.fileId,
      first.fileId,
    ]);
    expect(
      await service.findUnknownFileIds([first.fileId, 'file-missing']),
    ).toEqual(['file-missing']);
  });
});
