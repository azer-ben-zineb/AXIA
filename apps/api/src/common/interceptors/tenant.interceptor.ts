import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  ForbiddenException,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { UserPayload } from '../decorators/current-user.decorator';
import { Role } from '@azerdatavolt/shared';

@Injectable()
export class TenantInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const user = request.user as UserPayload | undefined;

    if (user) {
      const headerCompanyId = request.headers['x-company-id'];

      // SUPER_ADMIN can query global or target specific company
      if (user.role === Role.SUPER_ADMIN) {
        request.companyId = headerCompanyId || user.companyId || null;
      } else {
        // Inject tenant companyId into request context
        request.companyId = user.companyId;

        // Non-superadmin users cannot spoof X-Company-Id to access another tenant
        if (headerCompanyId && headerCompanyId !== user.companyId) {
          throw new ForbiddenException(
            'Tenant mismatch: Cannot access data outside your company scope',
          );
        }
      }
    }

    return next.handle();
  }
}
