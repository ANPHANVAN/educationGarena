/**
 * Comparison key for duplicate-stem warnings: Unicode NFC, lower case, whitespace collapsed.
 * Two stems that differ only in spacing or letter case share the same key.
 */
export function normalizeStem(stem: string): string {
  return stem.normalize('NFC').toLocaleLowerCase('vi').replace(/\s+/g, ' ').trim();
}
