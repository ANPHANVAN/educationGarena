import { Global, Module } from '@nestjs/common';
import { CLOCK_PORT } from './clock.port.js';
import { SystemClock } from './system-clock.js';

@Global()
@Module({
  providers: [{ provide: CLOCK_PORT, useClass: SystemClock }],
  exports: [CLOCK_PORT],
})
export class ClockModule {}
