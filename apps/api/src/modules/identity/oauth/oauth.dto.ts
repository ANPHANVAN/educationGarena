import { ApiProperty } from '@nestjs/swagger';

/** Swagger-only shape; runtime validation uses `completeOAuthSignupSchema` from `shared`. */
export class CompleteOAuthSignupDto {
  @ApiProperty({ example: true, description: 'Must be true: accepts ToS + Privacy' })
  acceptTerms!: boolean;
}
