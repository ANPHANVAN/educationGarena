import { Global, Module, type LoggerService } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createTransport } from 'nodemailer';
import type { EnvConfig } from '../config/env.schema.js';
import { LOGGER } from '../logging/logger.token.js';
import { ConsoleMailAdapter } from './console-mail.adapter.js';
import { MAIL_PORT, type MailPort } from './mail.port.js';
import { SmtpMailAdapter } from './smtp-mail.adapter.js';

function createMailAdapter(config: ConfigService<EnvConfig, true>, logger: LoggerService): MailPort {
  const host = config.get('SMTP_HOST', { infer: true });
  if (!host) {
    logger.log({ msg: 'mail.driver', driver: 'console' }, 'MailModule');
    return new ConsoleMailAdapter(logger);
  }
  const port = config.get('SMTP_PORT', { infer: true });
  logger.log({ msg: 'mail.driver', driver: 'smtp', host, port }, 'MailModule');
  const transporter = createTransport({ host, port, secure: port === 465 });
  return new SmtpMailAdapter(transporter, config.get('MAIL_FROM', { infer: true }));
}

@Global()
@Module({
  providers: [
    { provide: MAIL_PORT, inject: [ConfigService, LOGGER], useFactory: createMailAdapter },
  ],
  exports: [MAIL_PORT],
})
export class MailModule {}
