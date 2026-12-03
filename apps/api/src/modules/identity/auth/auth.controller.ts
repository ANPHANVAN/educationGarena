import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  Res,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiCookieAuth, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { loginSchema } from '@educational-arena/shared';
import type { EnvConfig } from '../../../platform/config/env.schema.js';
import { AuthService } from './auth.service.js';
import { LoginDto } from './login.dto.js';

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

  @Post('login')
  @ApiOperation({ summary: 'Login with email/password (sets httpOnly session cookie)' })
  @ApiOkResponse({ description: 'Authenticated user + session cookie' })
  async login(@Body() body: LoginDto, @Res({ passthrough: true }) res: Response) {
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      throw new UnauthorizedException('Invalid login payload');
    }

    const { sessionId, user } = await this.auth.login(parsed.data);
    res.cookie(this.cookieName, sessionId, {
      httpOnly: true,
      sameSite: 'lax',
      secure: this.isProduction,
      path: '/',
      maxAge: this.ttlSeconds * 1000,
    });
    return { user };
  }

  @Post('logout')
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Clear session cookie' })
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const sessionId = req.cookies?.[this.cookieName] as string | undefined;
    await this.auth.logout(sessionId);
    res.clearCookie(this.cookieName, { path: '/' });
    return { ok: true };
  }

  @Get('me')
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Current session user' })
  async me(@Req() req: Request) {
    const sessionId = req.cookies?.[this.cookieName] as string | undefined;
    const user = await this.auth.me(sessionId);
    if (!user) {
      throw new UnauthorizedException('Not authenticated');
    }
    return { user };
  }
}
