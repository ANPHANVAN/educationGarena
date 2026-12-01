import { describe, expect, it } from 'vitest';
import { PERMISSIONS, ROLE_CODES } from './permissions.js';

describe('PERMISSIONS', () => {
  it('exposes stable exam.create code', () => {
    expect(PERMISSIONS.EXAM_CREATE).toBe('exam.create');
  });

  it('does not encode UI forks by role name', () => {
    expect(ROLE_CODES.TEACHER).toBe('teacher');
    expect(Object.values(PERMISSIONS)).not.toContain('teacher');
  });
});
