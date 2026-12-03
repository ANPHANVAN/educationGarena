import { Global, Module } from '@nestjs/common';
import { ConsoleMailAdapter } from './console-mail.adapter.js';
import { MAIL_PORT } from './mail.port.js';

@Global()
@Module({
  providers: [{ provide: MAIL_PORT, useClass: ConsoleMailAdapter }],
  exports: [MAIL_PORT],
})
export class MailModule {}
