'use client';

import { useId, useState, type ChangeEvent } from 'react';
import Image from 'next/image';
import { ImagePlus, X } from 'lucide-react';
import { useFormContext, useWatch } from 'react-hook-form';
import { IMAGE_MIME_TYPES, type StoredImage } from '@educational-arena/shared';
import { Button, buttonClassName } from '@/components/ui/button';
import { ApiError } from '@/lib/api';
import { uploadImage } from '../api';
import { useFieldError } from './use-field-error';

const ACCEPTED_TYPES = Object.values(IMAGE_MIME_TYPES).join(',');

type ImageUploadFieldProps = {
  /** Form field holding the ordered file ids. */
  name: string;
  label: string;
  max: number;
  /** Images already saved, so their previews show before any new upload. */
  initialImages: StoredImage[];
  /** What the images belong to, for the alt text ("đề bài", "ngữ liệu"). */
  describes: string;
};

/** Uploads images one at a time and keeps their ids, in order, in a form field. */
export function ImageUploadField({
  name,
  label,
  max,
  initialImages,
  describes,
}: ImageUploadFieldProps) {
  const inputId = useId();
  const { setValue, control } = useFormContext();
  const fileIds = (useWatch({ control, name }) as string[] | undefined) ?? [];
  const [urls, setUrls] = useState(
    () => new Map(initialImages.map((image) => [image.fileId, image.url])),
  );
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fieldError = useFieldError(name);

  async function addImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setIsUploading(true);
    setUploadError(null);
    try {
      const image = await uploadImage(file);
      setUrls((current) => new Map(current).set(image.fileId, image.url));
      setValue(name, [...fileIds, image.fileId], { shouldDirty: true });
    } catch (error) {
      setUploadError(
        error instanceof ApiError
          ? (error.fieldErrors.file ?? error.message)
          : 'Không tải được ảnh. Kiểm tra mạng rồi thử lại.',
      );
    } finally {
      setIsUploading(false);
    }
  }

  function removeImage(fileId: string) {
    setValue(
      name,
      fileIds.filter((candidate) => candidate !== fileId),
      { shouldDirty: true },
    );
  }

  const message = uploadError ?? fieldError;

  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-medium text-ink-muted">{label}</span>
      {fileIds.length > 0 ? (
        <ul className="flex flex-wrap gap-3">
          {fileIds.map((fileId, index) => {
            const url = urls.get(fileId);
            return (
              <li key={fileId} className="flex flex-col items-start gap-1">
                {url ? (
                  <Image
                    src={url}
                    alt={`Ảnh ${index + 1} của ${describes}`}
                    width={240}
                    height={160}
                    unoptimized
                    className="h-32 w-auto rounded-md border border-line bg-sunken object-contain"
                  />
                ) : (
                  <span className="flex h-32 w-40 items-center justify-center rounded-md border border-line bg-sunken text-xs text-ink-subtle">
                    Ảnh {index + 1}
                  </span>
                )}
                <Button variant="secondary" onClick={() => removeImage(fileId)}>
                  <X aria-hidden className="size-4" />
                  Gỡ ảnh {index + 1}
                </Button>
              </li>
            );
          })}
        </ul>
      ) : null}
      {fileIds.length < max ? (
        <div>
          <input
            id={inputId}
            type="file"
            accept={ACCEPTED_TYPES}
            className="sr-only"
            onChange={addImage}
            disabled={isUploading}
          />
          <label
            htmlFor={inputId}
            className={buttonClassName(
              'secondary',
              isUploading ? 'pointer-events-none opacity-60' : 'cursor-pointer',
            )}
          >
            <ImagePlus aria-hidden className="size-4" />
            {isUploading ? 'Đang tải ảnh…' : 'Thêm ảnh'}
          </label>
        </div>
      ) : null}
      <p
        className={`text-xs ${message ? 'text-pen' : 'text-ink-subtle'}`}
        role={message ? 'alert' : undefined}
      >
        {message ?? `PNG, JPEG hoặc WebP. Tối đa ${max} ảnh.`}
      </p>
    </div>
  );
}
