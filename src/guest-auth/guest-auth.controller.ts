import { Controller, Post } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { GuestAuthService } from './guest-auth.service';

@ApiTags('auth')
@Controller('auth')
export class GuestAuthController {
  constructor(private readonly guestAuthService: GuestAuthService) {}

  @Post('guest')
  @ApiOperation({ summary: 'Create guest identity and return bearer token' })
  @ApiResponse({
    status: 201,
    schema: {
      example: {
        userId: '1f2c3c9a-c9f1-4ce5-8f5e-5ecfa8d2f6d2',
        accessToken: '1f2c3c9a-c9f1-4ce5-8f5e-5ecfa8d2f6d2',
        tokenType: 'Bearer',
        profileCompleted: false,
      },
    },
  })
  createGuest() {
    const auth = this.guestAuthService.issueGuestToken();
    return {
      userId: auth.user.id,
      accessToken: auth.accessToken,
      tokenType: auth.tokenType,
      profileCompleted: auth.user.hasCompletedProfile,
    };
  }
}
