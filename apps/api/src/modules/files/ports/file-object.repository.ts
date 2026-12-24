export const FILE_OBJECT_REPOSITORY = Symbol('FILE_OBJECT_REPOSITORY');

export type FileObjectDraft = {
  bucket: string;
  objectKey: string;
  mime: string;
  sizeBytes: number;
  checksum: string;
};

/** Where a file is used: `file_attachments` is polymorphic, without a foreign key to the entity. */
export type AttachmentTarget = {
  entityType: string;
  entityId: string;
  role: string;
};

export interface FileObjectRepository {
  create(file: FileObjectDraft): Promise<string>;
  /** Object keys of live (not soft-deleted) files, keyed by file id; unknown ids are absent. */
  findObjectKeys(fileIds: readonly string[]): Promise<Map<string, string>>;
  /** Replaces the target's attachments with `fileIds`, positioned in the given order. */
  replaceAttachments(
    target: AttachmentTarget,
    fileIds: readonly string[],
  ): Promise<void>;
  /** File ids attached to the target, by position. */
  listAttachedFileIds(target: AttachmentTarget): Promise<string[]>;
}
