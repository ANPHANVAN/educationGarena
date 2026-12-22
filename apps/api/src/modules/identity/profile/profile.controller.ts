import { Body, Controller, Patch } from '@nestjs/common';
import { ApiBody, ApiCookieAuth, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  updateProfileSchema,
  type SessionUser,
  type UpdateProfileInput,
} from '@educational-arena/shared';
import { CurrentUser } from '../guards/current-user.decorator.js';
import { UpdateProfileDto } from './profile.dto.js';
import { UserProfileService } from './user-profile.service.js';

@ApiTags('profile')
@ApiCookieAuth()
@Controller('me')
export class ProfileController {
  constructor(private readonly profiles: UserProfileService) {}

  @Patch('profile')
  @ApiOperation({ summary: 'Update own display name; every live session is refreshed' })
  @ApiBody({ type: UpdateProfileDto })
  @ApiOkResponse({ description: 'Updated session user' })
  async updateProfile(
    @CurrentUser() currentUser: SessionUser,
    @Body({ schema: updateProfileSchema }) body: UpdateProfileInput,
  ) {
    const user = await this.profiles.updateProfile(currentUser.id, body);
    return { user };
  }
}
