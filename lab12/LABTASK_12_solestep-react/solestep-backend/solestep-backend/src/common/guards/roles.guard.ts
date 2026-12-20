import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { Role } from '../enums/role.enum';
import { flowLog } from '../utils/flow-logger';

/**
 * STAGE 2c - GUARD (global): authorization by role.
 * Routes without @Roles(...) are open to any logged-in user.
 */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [context.getHandler(), context.getClass()]);
    if (!required || required.length === 0) return true;

    const user = context.switchToHttp().getRequest().user;
    if (!user || !required.includes(user.role)) {
      flowLog('2 GUARD', `RolesGuard -> FORBIDDEN (needs ${required.join('/')}, has ${user?.role ?? 'none'})`);
      throw new ForbiddenException('You do not have permission to perform this action');
    }

    flowLog('2 GUARD', `RolesGuard -> ok (${user.role})`);
    return true;
  }
}
