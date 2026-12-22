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
import { CurrentUser } from '../guards/current-user.decorator.js';
import { Public } from '../guards/public.decorator.js';
import { AuthCookies } from './auth-cookies.js';
import { AuthService } from './auth.service.js';
import { LoginDto, RegisterDto } from './auth.dto.js';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly cookies: AuthCookies,
  ) {}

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
    this.cookies.setSession(res, sessionId);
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
    this.cookies.setSession(res, sessionId);
    return { user };
  }

  @Post('logout')
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Clear session cookie' })
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    await this.auth.logout(this.cookies.readSession(req));
    this.cookies.clearSession(res);
    return { ok: true };
  }

  @Get('me')
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Current session user' })
  me(@CurrentUser() user: SessionUser) {
    return { user };
  }
}
