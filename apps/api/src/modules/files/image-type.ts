import {
  IMAGE_MIME_TYPES,
  type ImageMimeType,
} from '@educational-arena/shared';

export type ImageType = { mime: ImageMimeType; extension: string };

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const JPEG_SIGNATURE = [0xff, 0xd8, 0xff];

function startsWith(
  body: Buffer,
  signature: readonly number[],
  offset = 0,
): boolean {
  return signature.every((byte, index) => body[offset + index] === byte);
}

function asciiAt(body: Buffer, offset: number, text: string): boolean {
  return (
    body.subarray(offset, offset + text.length).toString('latin1') === text
  );
}

/** Image type read from the leading bytes; the client's Content-Type is never trusted. */
export function detectImageType(body: Buffer): ImageType | null {
  if (startsWith(body, PNG_SIGNATURE))
    return { mime: IMAGE_MIME_TYPES.PNG, extension: 'png' };
  if (startsWith(body, JPEG_SIGNATURE))
    return { mime: IMAGE_MIME_TYPES.JPEG, extension: 'jpg' };
  if (asciiAt(body, 0, 'RIFF') && asciiAt(body, 8, 'WEBP')) {
    return { mime: IMAGE_MIME_TYPES.WEBP, extension: 'webp' };
  }
  return null;
}
