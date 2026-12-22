import { describe, expect, it } from 'vitest';
import { collectPermissionCodes } from './session-user.js';

describe('collectPermissionCodes', () => {
  it('unions role and direct permissions without duplicates', () => {
    expect(
      collectPermissionCodes({
        rolePermissionCodes: [
          ['bank.read', 'exam.create'],
          ['bank.read', 'taxonomy.read'],
        ],
        directPermissionCodes: ['exam.create', 'settings.write'],
      }),
    ).toEqual(['bank.read', 'exam.create', 'taxonomy.read', 'settings.write']);
  });

  it('returns an empty list for a user without grants', () => {
    expect(collectPermissionCodes({ rolePermissionCodes: [], directPermissionCodes: [] })).toEqual(
      [],
    );
  });
});
