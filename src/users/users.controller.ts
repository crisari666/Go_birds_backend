import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import {
  AuthenticatedRequest,
  GuestBearerGuard,
} from '../guest-auth/guards/guest-bearer.guard';
import { User, UsersService } from './users.service';

interface CreateUserBody {
  email: string;
  displayName: string;
}

interface CompleteProfileBody {
  email: string;
  displayName: string;
}

@ApiTags('users')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @ApiOperation({ summary: 'Create user directly with completed profile' })
  create(@Body() body: CreateUserBody): User {
    if (!body?.email || !body?.displayName) {
      throw new BadRequestException('email and displayName are required');
    }

    return this.usersService.createUser(body.email, body.displayName);
  }

  @Get()
  @ApiOperation({ summary: 'List users' })
  findAll(): User[] {
    return this.usersService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get user by id' })
  findById(@Param('id') id: string): User {
    return this.usersService.findById(id);
  }

  @Patch('me/profile')
  @UseGuards(GuestBearerGuard)
  @ApiBearerAuth('guest-bearer')
  @ApiOperation({ summary: 'Complete guest profile and keep same UUID' })
  @ApiResponse({
    status: 200,
    schema: {
      example: {
        id: '1f2c3c9a-c9f1-4ce5-8f5e-5ecfa8d2f6d2',
        email: 'user@birds.app',
        displayName: 'Bird Lover',
        isGuest: false,
        hasCompletedProfile: true,
        createdAt: '2026-01-01T00:00:00.000Z',
      },
    },
  })
  completeProfile(@Req() req: AuthenticatedRequest, @Body() body: CompleteProfileBody): User {
    if (!body?.email || !body?.displayName) {
      throw new BadRequestException('email and displayName are required');
    }

    if (!req.authUserId) {
      throw new BadRequestException('Authenticated user id not found in request');
    }

    return this.usersService.completeGuestProfile(req.authUserId, body.email, body.displayName);
  }
}
