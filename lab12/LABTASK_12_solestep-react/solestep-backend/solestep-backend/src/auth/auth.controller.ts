import { Body, Controller, Get, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Public } from '../common/decorators/public.decorator';
import { RateLimit } from '../common/decorators/rate-limit.decorator';
import { AuthUser } from '../common/interfaces/auth-user.interface';
import { flowLog } from '../common/utils/flow-logger';
import { AuthService } from './auth.service';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { LoginDto } from './dto/login.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @RateLimit(10, 60)
  @HttpCode(HttpStatus.OK)
  @Post('login')
  login(@Body() credentials: LoginDto) {
    flowLog('5 CONTROLLER', 'AuthController.login()');
    return this.authService.login(credentials);
  }

  @HttpCode(HttpStatus.OK)
  @Post('logout')
  logout(@CurrentUser() user: AuthUser) {
    flowLog('5 CONTROLLER', 'AuthController.logout()');
    return this.authService.logout(user);
  }

  @Get('profile')
  profile(@CurrentUser('id') userId: number) {
    flowLog('5 CONTROLLER', 'AuthController.profile()');
    return this.authService.getProfile(userId);
  }

  @Public()
  @RateLimit(5, 60)
  @HttpCode(HttpStatus.OK)
  @Post('forgot-password')
  forgotPassword(@Body() body: ForgotPasswordDto) {
    flowLog('5 CONTROLLER', 'AuthController.forgotPassword()');
    return this.authService.forgotPassword(body);
  }

  @Public()
  @RateLimit(5, 60)
  @HttpCode(HttpStatus.OK)
  @Post('reset-password')
  resetPassword(@Body() body: ResetPasswordDto) {
    flowLog('5 CONTROLLER', 'AuthController.resetPassword()');
    return this.authService.resetPassword(body);
  }
}
