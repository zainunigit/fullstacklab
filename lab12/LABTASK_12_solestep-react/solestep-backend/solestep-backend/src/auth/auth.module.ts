import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { JWT_EXPIRES_IN_SECONDS, JWT_SECRET } from '../common/constants/app.constants';
import { UsersModule } from '../users/users.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { TokenBlacklistService } from './token-blacklist.service';

@Module({
  imports: [
    UsersModule,
    // global: true -> JwtService can be injected anywhere (e.g. in the global JwtAuthGuard)
    JwtModule.register({ global: true, secret: JWT_SECRET, signOptions: { expiresIn: JWT_EXPIRES_IN_SECONDS } }),
  ],
  controllers: [AuthController],
  providers: [AuthService, TokenBlacklistService],
  exports: [AuthService, TokenBlacklistService],
})
export class AuthModule {}
