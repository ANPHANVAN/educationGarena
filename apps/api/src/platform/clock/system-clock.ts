import { Injectable } from '@nestjs/common';
import type { ClockPort } from './clock.port.js';

@Injectable()
export class SystemClock implements ClockPort {
  now(): Date {
    return new Date();
  }
}
