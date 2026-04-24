import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './users/users.module';
import { PredictionsModule } from './predictions/predictions.module';
import { GuestAuthModule } from './guest-auth/guest-auth.module';

@Module({
  imports: [UsersModule, PredictionsModule, GuestAuthModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
