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

      // Header override check: users cannot spoof X-Company-Id
      const headerCompanyId = request.headers['x-company-id'];
      if (headerCompanyId && headerCompanyId !== user.companyId) {
        throw new ForbiddenException(
          'Tenant mismatch: Cannot access data outside your company scope',
        );
      }
    }

    return next.handle();
  }
}
