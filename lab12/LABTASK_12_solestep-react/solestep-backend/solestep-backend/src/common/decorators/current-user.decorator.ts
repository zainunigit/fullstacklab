import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { AuthUser } from '../interfaces/auth-user.interface';

/**
 * Injects the authenticated user (set by JwtAuthGuard).
 *   @CurrentUser() user: AuthUser
 *   @CurrentUser('id') userId: number
 */
export const CurrentUser = createParamDecorator((field: keyof AuthUser | undefined, ctx: ExecutionContext) => {
  const user: AuthUser | undefined = ctx.switchToHttp().getRequest().user;
  return field ? user?.[field] : user;
});
