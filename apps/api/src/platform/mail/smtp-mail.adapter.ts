import type { Transporter } from 'nodemailer';
import type { MailPort, OutboundMail } from './mail.port.js';

/** Adapter: MailPort over SMTP (Mailpit in dev, a real relay in production). */
export class SmtpMailAdapter implements MailPort {
  constructor(
    private readonly transporter: Transporter,
    private readonly from: string,
  ) {}

  async send(message: OutboundMail): Promise<void> {
    await this.transporter.sendMail({
      from: this.from,
      to: message.to,
      subject: message.subject,
      text: message.text,
    });
  }
}
