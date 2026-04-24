import { Injectable } from '@nestjs/common';
import { User, UsersService } from '../users/users.service';

@Injectable()
export class GuestAuthService {
  constructor(private readonly usersService: UsersService) {}

  issueGuestToken(): { user: User; accessToken: string; tokenType: 'Bearer' } {
    const user = this.usersService.createGuestUser();
    return {
      user,
      accessToken: user.id,
      tokenType: 'Bearer',
    };
  }
}
