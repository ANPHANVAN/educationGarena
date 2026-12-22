/** Image types accepted by upload. SVG is refused: opened directly it can run script. */
export const IMAGE_MIME_TYPES = {
  PNG: 'image/png',
  JPEG: 'image/jpeg',
  WEBP: 'image/webp',
} as const;

export type ImageMimeType = (typeof IMAGE_MIME_TYPES)[keyof typeof IMAGE_MIME_TYPES];

/** Multipart field name of `POST /files/images`. */
export const IMAGE_UPLOAD_FIELD = 'file';

/** A stored image and a short-lived (presigned) URL to display it. */
export type StoredImage = {
  fileId: string;
  url: string;
};
