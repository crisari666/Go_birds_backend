import { Module } from '@nestjs/common';
import { UsersModule } from '../users/users.module';
import { GuestAuthController } from './guest-auth.controller';
import { GuestAuthService } from './guest-auth.service';
import { GuestBearerGuard } from './guards/guest-bearer.guard';

@Module({
  imports: [UsersModule],
  controllers: [GuestAuthController],
  providers: [GuestAuthService, GuestBearerGuard],
  exports: [GuestBearerGuard],
})
export class GuestAuthModule {}
