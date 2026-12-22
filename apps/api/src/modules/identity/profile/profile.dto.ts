import { ApiProperty } from '@nestjs/swagger';

/** Swagger-only shape; runtime validation uses `updateProfileSchema` from `shared`. */
export class UpdateProfileDto {
  @ApiProperty({ example: 'Nguyễn Văn A', maxLength: 80 })
  displayName!: string;
}
