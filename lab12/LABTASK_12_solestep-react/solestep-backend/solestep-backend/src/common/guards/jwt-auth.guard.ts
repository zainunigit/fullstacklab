import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { TokenBlacklistService } from '../../auth/token-blacklist.service';
import { UsersService } from '../../users/users.service';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import { AuthUser } from '../interfaces/auth-user.interface';
import { flowLog } from '../utils/flow-logger';

const getErrorName = (err: unknown): string | undefined => {
  if (typeof err === 'object' && err !== null && 'name' in err) {
    const { name } = err as { name?: unknown };
    return typeof name === 'string' ? name : undefined;
  }
  return undefined;
};

/**
- STAGE 2b - GUARD (global): authentication.
- Every route needs a valid "Authorization: Bearer <token>" header unless it is marked @Public().
- On success the user is attached to `request.user`.
 */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly jwtService: JwtService,
    private readonly blacklist: TokenBlacklistService,
    private readonly usersService: UsersService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) {
      flowLog('2 GUARD', 'JwtAuthGuard -> public route, no token needed');
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const [scheme, token] = (request.headers.authorization || '').split(' ');
    if (scheme !== 'Bearer' || !token) {
      flowLog('2 GUARD', 'JwtAuthGuard -> REJECTED (no bearer token)');
      throw new UnauthorizedException('Missing or malformed authorization header');
    }

    let payload: { sub: number; jti: string; exp: number };
    try {
      payload = await this.jwtService.verifyAsync(token);
    } catch (error) {
      const errorName = getErrorName(error);
      flowLog('2 GUARD', `JwtAuthGuard -> REJECTED (${errorName})`);
      throw new UnauthorizedException(
        errorName === 'TokenExpiredError' ? 'Token has expired' : 'Invalid token',
      );
    }

    if (this.blacklist.isRevoked(payload.jti)) {
      flowLog('2 GUARD', 'JwtAuthGuard -> REJECTED (token revoked by logout)');
      throw new UnauthorizedException('Token has been revoked, please log in again');
    }

    const user = await this.usersService.findById(payload.sub);
    if (!user) {
      flowLog('2 GUARD', 'JwtAuthGuard -> REJECTED (user no longer exists)');
      throw new UnauthorizedException('User no longer exists');
    }

    const authUser: AuthUser = {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      jti: payload.jti,
      exp: payload.exp,
    };
    request.user = authUser;

    flowLog('2 GUARD', `JwtAuthGuard -> ok (user #${user.id}, ${user.role})`);
    return true;
  }
}