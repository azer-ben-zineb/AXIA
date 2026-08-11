import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Permission, PERMISSIONS, Role } from '@axiavault/shared';
import { PERMISSIONS_KEY } from '../decorators/permissions.decorator';
import { UserPayload } from '../decorators/current-user.decorator';

@Injectable()
export class PermissionGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredPermissions = this.reflector.getAllAndOverride<Permission[]>(
      PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredPermissions || requiredPermissions.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user as UserPayload | undefined;

    if (!user) {
      throw new ForbiddenException('User context missing');
    }

    // Super Admin bypasses all company-level permission checks
    if (user.role === Role.SUPER_ADMIN) {
      return true;
    }

    const userRole = user.role as Role;

    const hasAllPermissions = requiredPermissions.every((permission) => {
      const allowedRoles = PERMISSIONS[permission];
      if (!allowedRoles) return false;
      return (allowedRoles as readonly Role[]).includes(userRole);
    });

    if (!hasAllPermissions) {
      throw new ForbiddenException(
        `Insufficient permissions. Required: ${requiredPermissions.join(', ')}`,
      );
    }

    return true;
  }
}
