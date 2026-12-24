import { describe, expect, it } from 'vitest';
import {
  APP_MENU,
  listMasterDataEntriesFor,
  listMenuItemsFor,
  MASTER_DATA_ENTRIES,
} from './navigation.js';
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

describe('listMasterDataEntriesFor', () => {
  it('shows access screens to holders of user.role.grant only', () => {
    const keys = listMasterDataEntriesFor([PERMISSIONS.USER_ROLE_GRANT]).map((entry) => entry.key);
    expect(keys).toEqual(['users', 'roles', 'permissions']);
  });

  it('keeps entry keys unique', () => {
    const keys = MASTER_DATA_ENTRIES.map((entry) => entry.key);
    expect(new Set(keys).size).toBe(keys.length);
  });
});
