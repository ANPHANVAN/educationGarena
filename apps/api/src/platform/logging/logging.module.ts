import { Global, Module } from '@nestjs/common';
import { ConsoleAppLogger } from './console-app.logger.js';
import { LOGGER } from './logger.token.js';

@Global()
@Module({
  providers: [
    ConsoleAppLogger,
    { provide: LOGGER, useExisting: ConsoleAppLogger },
  ],
  exports: [LOGGER, ConsoleAppLogger],
})
export class LoggingModule {}
