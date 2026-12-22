import { describe, expect, it } from 'vitest';
import { APP_MENU, listMenuItemsFor } from './navigation.js';
import { PERMISSIONS } from './permissions.js';

describe('listMenuItemsFor', () => {
  it('shows only entries whose permission is granted, in registry order', () => {
    const keys = listMenuItemsFor([PERMISSIONS.CLASS_MANAGE, PERMISSIONS.BANK_READ]).map(
      (item) => item.key,
    );
    expect(keys).toEqual(['bank', 'classes']);
  });

  it('returns nothing for a user without permissions', () => {
    expect(listMenuItemsFor([])).toEqual([]);
  });

  it('keeps menu keys unique', () => {
    const keys = APP_MENU.map((item) => item.key);
    expect(new Set(keys).size).toBe(keys.length);
  });
});
