import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ForbiddenException,
  SetMetadata,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PrismaService } from '../../prisma/prisma.service';
import { UserPayload } from '../decorators/current-user.decorator';
import { Role } from '@azerdatavolt/shared';

export type PlanLimitResource = 'users' | 'forms' | 'records';
export const PLAN_LIMIT_RESOURCE_KEY = 'planLimitResource';

export const CheckPlanLimit = (resource: PlanLimitResource) =>
  SetMetadata(PLAN_LIMIT_RESOURCE_KEY, resource);

@Injectable()
export class PlanLimitGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const resource = this.reflector.getAllAndOverride<PlanLimitResource>(
      PLAN_LIMIT_RESOURCE_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!resource) return true;

    const user = context.switchToHttp().getRequest().user as UserPayload | undefined;
    if (!user || user.role === Role.SUPER_ADMIN || (user.role as any) === 'SUPER_ADMIN' || !user?.companyId) return true;

    const activeSub = await this.prisma.subscription.findFirst({
      where: { companyId: user.companyId, status: 'ACTIVE' },
      include: { plan: true },
    });

    if (!activeSub?.plan) return true;

    const limits: any = activeSub.plan.limits;

    if (resource === 'users' && limits?.maxUsers !== undefined && limits.maxUsers !== -1) {
      const count = await this.prisma.user.count({
        where: { companyId: user.companyId, deletedAt: null },
      });
      if (count >= limits.maxUsers) {
        throw new ForbiddenException(
          `Abonnement ${activeSub.plan.name} : Limite maximale de ${limits.maxUsers} utilisateurs atteinte. Veuillez mettre à niveau votre forfait.`,
        );
      }
    }

    if (resource === 'forms' && limits?.maxForms !== undefined && limits.maxForms !== -1) {
      const count = await this.prisma.dynamicForm.count({
        where: { companyId: user.companyId },
      });
      if (count >= limits.maxForms) {
        throw new ForbiddenException(
          `Abonnement ${activeSub.plan.name} : Limite maximale de ${limits.maxForms} formulaires atteinte. Veuillez mettre à niveau votre forfait.`,
        );
      }
    }

    if (resource === 'records' && limits?.maxRecords !== undefined && limits.maxRecords !== -1) {
      const count = await this.prisma.recordEntry.count({
        where: { companyId: user.companyId },
      });
      if (count >= limits.maxRecords) {
        throw new ForbiddenException(
          `Abonnement ${activeSub.plan.name} : Limite maximale de ${limits.maxRecords} enregistrements vault atteinte. Veuillez mettre à niveau votre forfait.`,
        );
      }
    }

    return true;
  }
}
