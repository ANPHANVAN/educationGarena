import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  Res,
  UnauthorizedException,
} from '@nestjs/common';
import { ApiCookieAuth, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { loginSchema } from '@educational-arena/shared';
import { AuthService } from './auth.service.js';
import { LoginDto } from './login.dto.js';

const COOKIE_NAME = process.env.SESSION_COOKIE_NAME ?? 'ea_session';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('login')
  @ApiOperation({ summary: 'Login with email/password (sets httpOnly session cookie)' })
  @ApiOkResponse({ description: 'Authenticated user + session cookie' })
  async login(@Body() body: LoginDto, @Res({ passthrough: true }) res: Response) {
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      throw new UnauthorizedException('Invalid login payload');
    }

    const { sessionId, user } = await this.auth.login(parsed.data);
    res.cookie(COOKIE_NAME, sessionId, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: Number(process.env.SESSION_TTL_SECONDS ?? 60 * 60 * 24 * 7) * 1000,
    });
    return { user };
  }

  @Post('logout')
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Clear session cookie' })
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const sessionId = req.cookies?.[COOKIE_NAME] as string | undefined;
    await this.auth.logout(sessionId);
    res.clearCookie(COOKIE_NAME, { path: '/' });
    return { ok: true };
  }

  @Get('me')
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Current session user' })
  async me(@Req() req: Request) {
    const sessionId = req.cookies?.[COOKIE_NAME] as string | undefined;
    const user = await this.auth.me(sessionId);
    if (!user) {
      throw new UnauthorizedException('Not authenticated');
    }
    return { user };
  }
}
