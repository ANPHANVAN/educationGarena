import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  ApiBody,
  ApiConflictResponse,
  ApiCookieAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import type { Request, Response } from 'express';
import {
  loginSchema,
  registerSchema,
  type LoginInput,
  type RegisterInput,
  type SessionUser,
} from '@educational-arena/shared';
import type { EnvConfig } from '#platform/config/env.schema.js';
import { CurrentUser } from '../guards/current-user.decorator.js';
import { Public } from '../guards/public.decorator.js';
import { AuthService } from './auth.service.js';
import { LoginDto, RegisterDto } from './auth.dto.js';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  private readonly cookieName: string;
  private readonly ttlSeconds: number;
  private readonly isProduction: boolean;

  constructor(
    private readonly auth: AuthService,
    config: ConfigService<EnvConfig, true>,
  ) {
    this.cookieName = config.get('SESSION_COOKIE_NAME', { infer: true });
    this.ttlSeconds = config.get('SESSION_TTL_SECONDS', { infer: true });
    this.isProduction = config.get('NODE_ENV', { infer: true }) === 'production';
  }

  @Post('register')
  @Public()
  @ApiOperation({ summary: 'Self sign-up (role student) + ToS/Privacy consent; sets session cookie' })
  @ApiBody({ type: RegisterDto })
  @ApiCreatedResponse({ description: 'Created user + session cookie' })
  @ApiConflictResponse({ description: 'AUTH_EMAIL_TAKEN' })
  async register(
    @Body({ schema: registerSchema }) body: RegisterInput,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { sessionId, user } = await this.auth.register(body);
    this.setSessionCookie(res, sessionId);
    return { user };
  }

  @Post('login')
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Login with email/password (sets httpOnly session cookie)' })
  @ApiBody({ type: LoginDto })
  @ApiOkResponse({ description: 'Authenticated user + session cookie' })
  async login(
    @Body({ schema: loginSchema }) body: LoginInput,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { sessionId, user } = await this.auth.login(body);
    this.setSessionCookie(res, sessionId);
    return { user };
  }

  @Post('logout')
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Clear session cookie' })
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    await this.auth.logout(this.readSessionId(req));
    res.clearCookie(this.cookieName, { path: '/' });
    return { ok: true };
  }

  @Get('me')
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Current session user' })
  me(@CurrentUser() user: SessionUser) {
    return { user };
  }

  private readSessionId(req: Request): string | undefined {
    return req.cookies?.[this.cookieName] as string | undefined;
  }

  private setSessionCookie(res: Response, sessionId: string): void {
    res.cookie(this.cookieName, sessionId, {
      httpOnly: true,
      sameSite: 'lax',
      secure: this.isProduction,
      path: '/',
      maxAge: this.ttlSeconds * 1000,
    });
  }
}
