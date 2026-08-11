import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  ForbiddenException,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { UserPayload } from '../decorators/current-user.decorator';
import { Role } from '@axiavault/shared';

@Injectable()
export class TenantInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const user = request.user as UserPayload | undefined;

    if (user) {
      // Inject tenant companyId into request context
      request.companyId = user.companyId;

      // Header override attempt check: normal users cannot spoof X-Company-Id
      const headerCompanyId = request.headers['x-company-id'];
      if (headerCompanyId && user.role !== Role.SUPER_ADMIN) {
        if (headerCompanyId !== user.companyId) {
          throw new ForbiddenException(
            'Tenant mismatch: Cannot access data outside your company scope',
          );
        }
      }

      // If Super Admin provided an explicit X-Company-Id header, allow switching tenant context
      if (user.role === Role.SUPER_ADMIN && headerCompanyId) {
        request.companyId = headerCompanyId;
      }
    }

    return next.handle();
  }
}
