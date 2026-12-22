import { ApiProperty } from '@nestjs/swagger';

/** Swagger-only shapes; runtime validation uses the Zod schemas from `shared`. */
export class ForgotPasswordDto {
  @ApiProperty({ example: 'student@demo.local' })
  email!: string;
}

export class ResetPasswordDto {
  @ApiProperty({ description: 'Token from the emailed link' })
  token!: string;

  @ApiProperty({ example: 'new-password-123', minLength: 8, maxLength: 128 })
  password!: string;
}
