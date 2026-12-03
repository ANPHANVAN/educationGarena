import { ConsoleLogger, Injectable } from '@nestjs/common';

/**
 * Adapter: Nest LoggerService with JSON stdout + field redact.
 * Swap provider (e.g. Pino) later without changing call-sites.
 */
@Injectable()
export class ConsoleAppLogger extends ConsoleLogger {
  constructor() {
    super({
      json: true,
      logLevels: ['log', 'error', 'warn', 'debug', 'verbose', 'fatal'],
      redact: [
        'password',
        'authorization',
        'cookie',
        'SESSION_SECRET',
        'passwordHash',
      ],
    });
  }
}
