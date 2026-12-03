import { Inject, Injectable, type LoggerService } from '@nestjs/common';
import { LOGGER } from '../logging/logger.token.js';
import type { MailPort, OutboundMail } from './mail.port.js';

/**
 * Adapter: dev mail driver. Logs delivery metadata and does not open SMTP.
 * Swap for a Mailpit/SMTP adapter later without changing call-sites.
 * Body is omitted — magic-link tokens must not land in logs.
 */
@Injectable()
export class ConsoleMailAdapter implements MailPort {
  constructor(@Inject(LOGGER) private readonly logger: LoggerService) {}

  async send(message: OutboundMail): Promise<void> {
    this.logger.log(
      {
        msg: 'mail.send',
        to: message.to,
        subject: message.subject,
        bodyLength: message.text.length,
      },
      ConsoleMailAdapter.name,
    );
  }
}
