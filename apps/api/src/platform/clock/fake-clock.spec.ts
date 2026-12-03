import { describe, expect, it } from 'vitest';
import { FakeClock } from './fake-clock.js';

describe('FakeClock', () => {
  it('freezes now until advanced or set', () => {
    const frozen = new Date('2026-06-15T12:00:00.000Z');
    const clock = new FakeClock(frozen);

    expect(clock.now().getTime()).toBe(frozen.getTime());
    expect(clock.now().getTime()).toBe(frozen.getTime());

    clock.advance(60_000);
    expect(clock.now().toISOString()).toBe('2026-06-15T12:01:00.000Z');

    clock.set(new Date('2026-12-01T00:00:00.000Z'));
    expect(clock.now().toISOString()).toBe('2026-12-01T00:00:00.000Z');
  });
});
