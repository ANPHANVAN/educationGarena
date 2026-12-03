export const STORAGE_PORT = Symbol('STORAGE_PORT');

export type PutObjectInput = {
  key: string;
  body: Buffer;
  contentType: string;
};

export type StoredObjectRef = {
  bucket: string;
  key: string;
};

export type StoredObjectBody = {
  body: Buffer;
  contentType: string;
};

/** ADR-05: put / get / delete / presign. Binary stays in object storage; Postgres keeps metadata later. */
export interface StoragePort {
  put(input: PutObjectInput): Promise<StoredObjectRef>;
  get(key: string): Promise<StoredObjectBody | null>;
  delete(key: string): Promise<void>;
  presignGet(key: string, ttlSeconds: number): Promise<string>;
}
