import { describe, expect, it } from 'vitest';
import { buildSmtpTransportOptions } from './smtp-transport-options.js';

describe('buildSmtpTransportOptions', () => {
  it('sends without AUTH when no credentials are set (Mailpit)', () => {
    expect(buildSmtpTransportOptions({ host: 'localhost', port: 1025 })).toEqual({
      host: 'localhost',
      port: 1025,
      secure: false,
    });
  });

  it('uses implicit TLS with AUTH on port 465', () => {
    expect(
      buildSmtpTransportOptions({
        host: 'smtp.gmail.com',
        port: 465,
        user: 'arena@gmail.com',
        pass: 'app-password',
      }),
    ).toEqual({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      requireTLS: false,
      auth: { user: 'arena@gmail.com', pass: 'app-password' },
    });
  });

  it('requires STARTTLS before AUTH on port 587', () => {
    const options = buildSmtpTransportOptions({
      host: 'smtp.gmail.com',
      port: 587,
      user: 'arena@gmail.com',
      pass: 'app-password',
    });
    expect(options.secure).toBe(false);
    expect(options.requireTLS).toBe(true);
    expect(options.auth).toEqual({ user: 'arena@gmail.com', pass: 'app-password' });
  });
});
