import { CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PrismaService } from '../../prisma/prisma.service';
export type PlanLimitResource = 'users' | 'forms' | 'records';
export declare const PLAN_LIMIT_RESOURCE_KEY = "planLimitResource";
export declare const CheckPlanLimit: (resource: PlanLimitResource) => import("@nestjs/common").CustomDecorator<string>;
export declare class PlanLimitGuard implements CanActivate {
    private readonly reflector;
    private readonly prisma;
    constructor(reflector: Reflector, prisma: PrismaService);
    canActivate(context: ExecutionContext): Promise<boolean>;
}
