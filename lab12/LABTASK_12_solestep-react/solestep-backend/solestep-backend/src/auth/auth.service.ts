import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { createHash, randomBytes, randomUUID } from 'crypto';
import { JWT_EXPIRES_IN_SECONDS } from '../common/constants/app.constants';
import { AuthUser } from '../common/interfaces/auth-user.interface';
import { flowLog } from '../common/utils/flow-logger';
import { verifyPassword } from '../common/utils/password.util';
import { UsersService } from '../users/users.service';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { LoginDto } from './dto/login.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { TokenBlacklistService } from './token-blacklist.service';

const RESET_TOKEN_TTL_MS = 15 * 60 * 1000;

@Injectable()
export class AuthService {
  // sha256(resetToken) -> who it belongs to and when it expires
  private readonly resetTokens = new Map<string, { userId: number; expiresAt: number }>();

  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly blacklist: TokenBlacklistService,
  ) {}

  async login(dto: LoginDto) {
    flowLog('6 SERVICE', `AuthService.login(${dto.email})`);
    const user = await this.usersService.findByEmail(dto.email);
    if (!user || !verifyPassword(dto.password, user.passwordHash)) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const accessToken = await this.jwtService.signAsync({
      sub: user.id,
      email: user.email,
      role: user.role,
      jti: randomUUID(),
    });

    return {
      message: 'Login successful',
      accessToken,
      tokenType: 'Bearer',
      expiresIn: JWT_EXPIRES_IN_SECONDS,
      user: { id: user.id, fullName: user.fullName, email: user.email, role: user.role },
    };
  }

  logout(user: AuthUser) {
    flowLog('6 SERVICE', `AuthService.logout(user #${user.id})`);
    this.blacklist.revoke(user.jti, user.exp);
    return { message: 'Logged out successfully' };
  }

  async getProfile(userId: number) {
    flowLog('6 SERVICE', `AuthService.getProfile(user #${userId})`);
    return this.usersService.getUserById(userId);
  }

  async forgotPassword(dto: ForgotPasswordDto) {
    flowLog('6 SERVICE', `AuthService.forgotPassword(${dto.email})`);
    const message = 'If the account exists, a password reset has been started';
    const user = await this.usersService.findByEmail(dto.email);
    if (!user) return { message };

    // drop older tokens of this user, then issue a new one
    for (const [hash, entry] of this.resetTokens) {
      if (entry.userId === user.id) this.resetTokens.delete(hash);
    }
    const resetToken = randomBytes(24).toString('hex');
    this.resetTokens.set(this.hash(resetToken), {
      userId: user.id,
      expiresAt: Date.now() + RESET_TOKEN_TTL_MS,
    });

    // DEMO ONLY: a real app e-mails the token. Here it is returned so the lab can be tested without a mail server.
    return process.env.NODE_ENV === 'production'
      ? { message }
      : { message, resetToken, expiresInMinutes: 15 };
  }

  async resetPassword(dto: ResetPasswordDto) {
    flowLog('6 SERVICE', `AuthService.resetPassword(${dto.email})`);
    const user = await this.usersService.findByEmail(dto.email);
    const entry = this.resetTokens.get(this.hash(dto.token));

    if (!user || !entry || entry.userId !== user.id || entry.expiresAt < Date.now()) {
      throw new BadRequestException('Invalid or expired reset token');
    }

    await this.usersService.setPassword(user.id, dto.newPassword);
    this.resetTokens.delete(this.hash(dto.token)); // single use
    return { message: 'Password has been reset. You can now log in with the new password.' };
  }

  private hash(value: string) {
    return createHash('sha256').update(value).digest('hex');
  }
}