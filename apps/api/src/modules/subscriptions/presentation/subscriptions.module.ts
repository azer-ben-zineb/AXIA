import { Injectable, Controller, Get, Post, Body, UseGuards, NotFoundException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { PrismaService } from '../../../prisma/prisma.service';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import type { UserPayload } from '../../../common/decorators/current-user.decorator';
import { RequirePermissions } from '../../../common/decorators/permissions.decorator';
import { PermissionGuard } from '../../../common/guards/permission.guard';

import { RedisService } from '../../../redis/redis.service';

@Injectable()
export class SubscriptionsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redisService: RedisService,
  ) {}

  async getPlans() {
    return this.prisma.subscriptionPlan.findMany({
      where: { isActive: true },
      orderBy: { price: 'asc' },
    });
  }

  async getCurrentSubscription(companyId: string) {
    const sub = await this.prisma.subscription.findFirst({
      where: { companyId, status: 'ACTIVE' },
      include: { plan: true, payments: { orderBy: { createdAt: 'desc' } } },
    });
    if (!sub) throw new NotFoundException('No active subscription found');
    return sub;
  }

  async simulatePaymentAndSubscribe(companyId: string, planId: string, paymentMethod: string) {
    const plan = await this.prisma.subscriptionPlan.findUnique({ where: { id: planId } });
    if (!plan) throw new NotFoundException('Plan not found');

    const result = await this.prisma.$transaction(async (tx) => {
      // 1. Deactivate current active subscription
      await tx.subscription.updateMany({
        where: { companyId, status: 'ACTIVE' },
        data: { status: 'CANCELLED' },
      });

      // 2. Create new subscription
      const subscription = await tx.subscription.create({
        data: {
          companyId,
          planId: plan.id,
          status: 'ACTIVE',
          paymentMethod,
          startDate: new Date(),
          endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
        },
      });

      // 3. Create simulated payment & invoice
      const invoiceNumber = `INV-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
      await tx.payment.create({
        data: {
          subscriptionId: subscription.id,
          amount: plan.price,
          status: 'SUCCESS',
          method: paymentMethod,
          invoiceNumber,
          paidAt: new Date(),
        },
      });

      return tx.subscription.findUnique({
        where: { id: subscription.id },
        include: { plan: true, payments: true },
      });
    });

    // Invalidate dashboard stats cache for company so limits update immediately
    await this.redisService.invalidateCache('dashboard', companyId);
    await this.redisService.invalidateCache('dashboard', 'superadmin');

    return result;
  }
}

@ApiTags('Subscriptions')
@ApiBearerAuth()
@UseGuards(PermissionGuard)
@Controller('subscriptions')
export class SubscriptionsController {
  constructor(private readonly subscriptionsService: SubscriptionsService) {}

  @Get('plans')
  @RequirePermissions('subscriptions:read')
  @ApiOperation({ summary: 'Get all available subscription plans' })
  async getPlans() {
    return this.subscriptionsService.getPlans();
  }

  @Get('current')
  @RequirePermissions('subscriptions:read')
  @ApiOperation({ summary: 'Get active subscription for tenant' })
  async getCurrent(@CurrentUser() user: UserPayload) {
    if (!user.companyId) {
      return null;
    }
    return this.subscriptionsService.getCurrentSubscription(user.companyId);
  }

  @Post('subscribe')
  @RequirePermissions('subscriptions:update')
  @ApiOperation({ summary: 'Simulate payment and upgrade subscription plan' })
  async subscribe(
    @CurrentUser() user: UserPayload,
    @Body() dto: { planId: string; paymentMethod: string; companyId?: string },
  ) {
    const targetCompanyId = dto.companyId || user.companyId;
    if (!targetCompanyId) {
      throw new NotFoundException('Identifiant entreprise manquant pour la souscription');
    }
    return this.subscriptionsService.simulatePaymentAndSubscribe(
      targetCompanyId,
      dto.planId,
      dto.paymentMethod || 'CREDIT_CARD',
    );
  }
}

import { Module } from '@nestjs/common';
@Module({
  controllers: [SubscriptionsController],
  providers: [SubscriptionsService],
  exports: [SubscriptionsService],
})
export class SubscriptionsModule {}
