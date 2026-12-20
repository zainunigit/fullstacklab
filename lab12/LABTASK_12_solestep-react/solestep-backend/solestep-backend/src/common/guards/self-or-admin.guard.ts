import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Role } from '../enums/role.enum';
import { flowLog } from '../utils/flow-logger';

/**
 * STAGE 2d - GUARD (route level, via @UseGuards)
 * For routes like /users/:id - a customer may only touch their own record, an admin may touch any.
 */
@Injectable()
export class SelfOrAdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    const targetId = Number(request.params.id);

    if (user && (user.role === Role.Admin || user.id === targetId)) {
      flowLog('2 GUARD', `SelfOrAdminGuard -> ok (user #${user.id} -> /users/${targetId})`);
      return true;
    }
    flowLog('2 GUARD', `SelfOrAdminGuard -> FORBIDDEN (user #${user?.id} -> /users/${targetId})`);
    throw new ForbiddenException('You can only access your own account');
  }
}
