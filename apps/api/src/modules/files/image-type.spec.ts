import { describe, expect, it } from 'vitest';
import { detectImageType } from './image-type.js';

describe('detectImageType', () => {
  it.each([
    [
      'png',
      [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00],
      'image/png',
    ],
    ['jpeg', [0xff, 0xd8, 0xff, 0xe0, 0x00], 'image/jpeg'],
    [
      'webp',
      [
        ...Buffer.from('RIFF'),
        0x24,
        0x00,
        0x00,
        0x00,
        ...Buffer.from('WEBPVP8 '),
      ],
      'image/webp',
    ],
  ])('recognises %s by its leading bytes', (_name, bytes, mime) => {
    expect(detectImageType(Buffer.from(bytes))?.mime).toBe(mime);
  });

  it.each([
    ['svg', Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"/>')],
    ['gif', Buffer.from('GIF89a')],
    ['riff that is not webp', Buffer.from('RIFF\x24\x00\x00\x00WAVEfmt ')],
    ['empty', Buffer.alloc(0)],
  ])('refuses %s', (_name, body) => {
    expect(detectImageType(body)).toBeNull();
  });
});
