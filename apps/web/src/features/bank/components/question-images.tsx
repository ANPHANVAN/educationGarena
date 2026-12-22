import Image from 'next/image';
import type { StoredImage } from '@educational-arena/shared';

type QuestionImagesProps = {
  images: StoredImage[];
  /** What the images belong to, for the alt text ("đề bài", "ngữ liệu"). */
  describes?: string;
};

/** Images of a stem or stimulus; URLs are presigned and expire, so they are never cached. */
export function QuestionImages({ images, describes = 'đề bài' }: QuestionImagesProps) {
  if (images.length === 0) return null;
  return (
    <ul className="flex flex-col gap-3">
      {images.map((image, index) => (
        <li key={image.fileId}>
          <Image
            src={image.url}
            alt={`Hình ${index + 1} của ${describes}`}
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
