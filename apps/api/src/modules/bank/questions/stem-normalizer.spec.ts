import { describe, expect, it } from 'vitest';
import { normalizeStem } from './stem-normalizer.js';

describe('normalizeStem', () => {
  it('ignores letter case and spacing differences', () => {
    expect(normalizeStem('  Tính  ĐẠO hàm\n của $y = x^2$ ')).toBe(
      normalizeStem('tính đạo hàm của $y = x^2$'),
    );
  });

  it('treats composed and decomposed Vietnamese letters alike', () => {
    expect(normalizeStem('Hàm số'.normalize('NFD'))).toBe(normalizeStem('Hàm số'));
  });
});
