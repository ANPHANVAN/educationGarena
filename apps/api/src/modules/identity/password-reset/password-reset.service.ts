import { Inject, Injectable, type LoggerService } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHash, randomBytes } from 'node:crypto';
import * as argon2 from 'argon2';
import {
  AppError,
  AUDIT_ACTIONS,
  ERROR_CODES,
  type ForgotPasswordInput,
  type ResetPasswordInput,
} from '@educational-arena/shared';
import { CLOCK_PORT, type ClockPort } from '#platform/clock/clock.port.js';
import type { EnvConfig } from '#platform/config/env.schema.js';
import { TRANSACTION_PORT, type TransactionPort } from '#platform/database/transaction.port.js';
import { LOGGER } from '#platform/logging/logger.token.js';
import { MAIL_PORT, type MailPort, type OutboundMail } from '#platform/mail/mail.port.js';
import { AUDIT_PORT, type AuditPort } from '#modules/audit/ports/audit.port.js';
import {
  PASSWORD_RESET_TOKEN_STORE,
  type PasswordResetTokenStore,
} from '../ports/password-reset-token.store.js';
import { USER_AUTH_REPOSITORY, type UserAuthRepository } from '../ports/user-auth.repository.js';
import { SessionService } from '../session.service.js';

const TOKEN_BYTES = 32;

export function hashResetToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

function invalidResetToken(): AppError {
  return new AppError(
    ERROR_CODES.AUTH_RESET_TOKEN_INVALID,
    'Link đặt lại mật khẩu không hợp lệ hoặc đã hết hạn',
    400,
  );
}

@Injectable()
export class PasswordResetService {
  private readonly ttlSeconds: number;
  private readonly webOrigin: string;

  constructor(
    @Inject(USER_AUTH_REPOSITORY) private readonly users: UserAuthRepository,
    @Inject(PASSWORD_RESET_TOKEN_STORE) private readonly tokens: PasswordResetTokenStore,
    @Inject(MAIL_PORT) private readonly mail: MailPort,
    @Inject(AUDIT_PORT) private readonly audit: AuditPort,
    @Inject(TRANSACTION_PORT) private readonly tx: TransactionPort,
    @Inject(CLOCK_PORT) private readonly clock: ClockPort,
    @Inject(LOGGER) private readonly logger: LoggerService,
    private readonly sessions: SessionService,
    config: ConfigService<EnvConfig, true>,
  ) {
    this.ttlSeconds = config.get('PASSWORD_RESET_TTL_SECONDS', { infer: true });
    this.webOrigin = config.get('WEB_ORIGIN', { infer: true });
  }

  /** Resolves the same way whether or not the email has an account, so callers cannot probe it. */
  async requestReset(input: ForgotPasswordInput): Promise<void> {
    const account = await this.users.findByEmailForLogin(input.email);
    if (!account) return;

    const token = randomBytes(TOKEN_BYTES).toString('base64url');
    const expiresAt = new Date(this.clock.now().getTime() + this.ttlSeconds * 1000);
    await this.tokens.save(hashResetToken(token), { userId: account.id, expiresAt }, this.ttlSeconds);

    try {
      await this.mail.send(this.buildResetMail(account, token));
    } catch (error) {
      this.logger.error(
        { msg: 'password_reset.mail_failed', userId: account.id, error: String(error) },
        undefined,
        PasswordResetService.name,
      );
    }
  }

  async resetPassword(input: ResetPasswordInput): Promise<void> {
    const ticket = await this.tokens.take(hashResetToken(input.token));
    if (!ticket || ticket.expiresAt <= this.clock.now()) throw invalidResetToken();

    const passwordHash = await argon2.hash(input.password);
    await this.tx.run(async () => {
      const wasUpdated = await this.users.updatePasswordHash(ticket.userId, passwordHash);
      if (!wasUpdated) throw invalidResetToken();
      await this.audit.record({
        occurredAt: this.clock.now(),
        actorUserId: ticket.userId,
        actionCode: AUDIT_ACTIONS.IDENTITY_PASSWORD_RESET,
        entityType: 'user',
        entityId: ticket.userId,
        before: null,
        after: { via: 'email_link' },
        requestId: null,
      });
    });

    await this.sessions.destroyAllForUser(ticket.userId);
  }

  private buildResetMail(account: { email: string; displayName: string }, token: string): OutboundMail {
    const link = `${this.webOrigin}/reset-password?token=${token}`;
    const ttlMinutes = Math.round(this.ttlSeconds / 60);
    return {
      to: account.email,
      subject: 'Đặt lại mật khẩu Educational Arena',
      text: [
        `Chào ${account.displayName},`,
        '',
        `Có yêu cầu đặt lại mật khẩu cho tài khoản ${account.email}.`,
        `Mở link sau để đặt mật khẩu mới. Link dùng được một lần và hết hạn sau ${ttlMinutes} phút:`,
        '',
        link,
        '',
        'Nếu bạn không yêu cầu, hãy bỏ qua email này. Mật khẩu hiện tại vẫn giữ nguyên.',
      ].join('\n'),
    };
  }
}
