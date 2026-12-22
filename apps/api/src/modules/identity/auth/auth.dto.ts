import { ApiProperty } from '@nestjs/swagger';

/** Swagger-only shapes; runtime validation uses the Zod schemas from `shared`. */
export class LoginDto {
  @ApiProperty({ example: 'teacher@demo.local' })
  email!: string;

  @ApiProperty({ example: 'password123' })
  password!: string;
}

export class RegisterDto {
  @ApiProperty({ example: 'student@demo.local' })
  email!: string;

  @ApiProperty({ example: 'password123', minLength: 8, maxLength: 128 })
  password!: string;

  @ApiProperty({ example: 'Nguyễn Văn A', maxLength: 80 })
  displayName!: string;

  @ApiProperty({ example: true, description: 'Must be true: accepts ToS + Privacy' })
  acceptTerms!: boolean;
}
