import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import {
  forgotPasswordSchema,
  resetPasswordSchema,
  type ForgotPasswordInput,
  type ResetPasswordInput,
} from '@educational-arena/shared';
import { Public } from '../guards/public.decorator.js';
import { ForgotPasswordDto, ResetPasswordDto } from './password-reset.dto.js';
import { PasswordResetService } from './password-reset.service.js';

@ApiTags('auth')
@Public()
@Controller('auth/password')
export class PasswordResetController {
  constructor(private readonly passwordReset: PasswordResetService) {}

  @Post('forgot')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Email a one-time reset link; same response whether the account exists' })
  @ApiBody({ type: ForgotPasswordDto })
  @ApiOkResponse({ description: 'Always { ok: true }' })
  async forgot(@Body({ schema: forgotPasswordSchema }) body: ForgotPasswordInput) {
    await this.passwordReset.requestReset(body);
    return { ok: true };
  }

  @Post('reset')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Set a new password from the link token; ends every session of the user' })
  @ApiBody({ type: ResetPasswordDto })
  @ApiOkResponse({ description: '{ ok: true }' })
  @ApiBadRequestResponse({ description: 'AUTH_RESET_TOKEN_INVALID or VALIDATION' })
  async reset(@Body({ schema: resetPasswordSchema }) body: ResetPasswordInput) {
    await this.passwordReset.resetPassword(body);
    return { ok: true };
  }
}
