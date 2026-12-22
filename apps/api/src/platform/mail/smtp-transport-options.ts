import type SMTPTransport from 'nodemailer/lib/smtp-transport/index.js';

export interface SmtpSettings {
  host: string;
  port: number;
  user?: string;
  pass?: string;
}

const IMPLICIT_TLS_PORT = 465;

/**
 * Port 465 → implicit TLS. Other ports start plain and upgrade via STARTTLS;
 * with credentials the upgrade is required so AUTH never goes out in clear text.
 */
export function buildSmtpTransportOptions(settings: SmtpSettings): SMTPTransport.Options {
  const secure = settings.port === IMPLICIT_TLS_PORT;
  const { host, port, user, pass } = settings;
  if (!user || !pass) return { host, port, secure };
  return { host, port, secure, requireTLS: !secure, auth: { user, pass } };
}
