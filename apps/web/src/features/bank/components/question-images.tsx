import Image from 'next/image';
import type { StoredImage } from '@educational-arena/shared';

/** Stem images under the stem; URLs are presigned and expire, so they are never cached. */
export function QuestionImages({ images }: { images: StoredImage[] }) {
  if (images.length === 0) return null;
  return (
    <ul className="flex flex-col gap-3">
      {images.map((image, index) => (
        <li key={image.fileId}>
          <Image
            src={image.url}
            alt={`Hình ${index + 1} của đề bài`}
            width={720}
            height={480}
            unoptimized
            className="h-auto max-h-96 w-auto max-w-full rounded-md border border-line"
          />
        </li>
      ))}
    </ul>
  );
}
