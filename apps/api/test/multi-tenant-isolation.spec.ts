import { TenantInterceptor } from '../src/common/interceptors/tenant.interceptor';
import { ForbiddenException, ExecutionContext } from '@nestjs/common';
import { Role } from '@azerdatavolt/shared';

describe('TenantInterceptor - Multi-Tenant Isolation Verification', () => {
  let interceptor: TenantInterceptor;

  beforeEach(() => {
    interceptor = new TenantInterceptor();
  });

  function mockContext(user: any, headers: Record<string, string> = {}): ExecutionContext {
    const req = {
      user,
      headers,
      companyId: null,
    };
    return {
      switchToHttp: () => ({
        getRequest: () => req,
      }),
    } as any;
  }

  const nextHandler = {
    handle: jest.fn().mockReturnValue('SUCCESS'),
  };

  it('should lock request companyId to user companyId', () => {
    const reqUser = { id: 'u1', role: Role.USER, companyId: 'company-A' };
    const ctx = mockContext(reqUser);

    interceptor.intercept(ctx, nextHandler);
    const req: any = ctx.switchToHttp().getRequest();

    expect(req.companyId).toBe('company-A');
  });

  it('should throw ForbiddenException if user attempts X-Company-Id header spoofing across tenants', () => {
    const reqUser = { id: 'u1', role: Role.USER, companyId: 'company-A' };
    const ctx = mockContext(reqUser, { 'x-company-id': 'company-B' });

    expect(() => interceptor.intercept(ctx, nextHandler)).toThrow(ForbiddenException);
  });

  it('should allow Super Admin to switch company context using X-Company-Id header', () => {
    const reqSuperAdmin = { id: 'sa1', role: Role.SUPER_ADMIN, companyId: null };
    const ctx = mockContext(reqSuperAdmin, { 'x-company-id': 'company-B' });

    interceptor.intercept(ctx, nextHandler);
    const req: any = ctx.switchToHttp().getRequest();

    expect(req.companyId).toBe('company-B');
  });
});
