import type { ClockPort } from './clock.port.js';

/** Test helper: freeze or advance "now" without wall-clock waits. */
export class FakeClock implements ClockPort {
  constructor(private current: Date = new Date('2026-01-01T00:00:00.000Z')) {}

  now(): Date {
    return new Date(this.current.getTime());
  }

  set(next: Date): void {
    this.current = new Date(next.getTime());
  }

  advance(ms: number): void {
    this.current = new Date(this.current.getTime() + ms);
  }
}
