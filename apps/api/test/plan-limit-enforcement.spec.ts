import { PlanLimitGuard } from '../src/common/guards/plan-limit.guard';
import { ForbiddenException, ExecutionContext } from '@nestjs/common';
import { Role } from '@azerdatavolt/shared';

describe('PlanLimitGuard - Subscription Limits Enforcement', () => {
  let guard: PlanLimitGuard;
  let mockReflector: any;
  let mockPrisma: any;

  beforeEach(() => {
    mockReflector = {
      getAllAndOverride: jest.fn(),
    };
    mockPrisma = {
      subscription: {
        findFirst: jest.fn(),
      },
      user: {
        count: jest.fn(),
      },
      dynamicForm: {
        count: jest.fn(),
      },
      recordEntry: {
        count: jest.fn(),
      },
    };
    guard = new PlanLimitGuard(mockReflector, mockPrisma);
  });

  function mockContext(user: any): ExecutionContext {
    return {
      getHandler: () => ({}),
      getClass: () => ({}),
      switchToHttp: () => ({
        getRequest: () => ({ user }),
      }),
    } as any;
  }

  it('should throw ForbiddenException when company exceeds maxUsers limit', async () => {
    mockReflector.getAllAndOverride.mockReturnValue('users');
    mockPrisma.subscription.findFirst.mockResolvedValue({
      plan: { name: 'Free', limits: { maxUsers: 3 } },
    });
    mockPrisma.user.count.mockResolvedValue(3); // Already at max limit 3

    const ctx = mockContext({ id: 'u1', role: Role.ADMIN, companyId: 'company-free' });

    await expect(guard.canActivate(ctx)).rejects.toThrow(ForbiddenException);
  });

  it('should allow user creation when company is below maxUsers limit', async () => {
    mockReflector.getAllAndOverride.mockReturnValue('users');
    mockPrisma.subscription.findFirst.mockResolvedValue({
      plan: { name: 'Pro', limits: { maxUsers: 10 } },
    });
    mockPrisma.user.count.mockResolvedValue(4); // Below limit 10

    const ctx = mockContext({ id: 'u1', role: Role.ADMIN, companyId: 'company-pro' });

    const result = await guard.canActivate(ctx);
    expect(result).toBe(true);
  });
});
