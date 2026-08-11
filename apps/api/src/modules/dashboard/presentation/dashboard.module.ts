import { Injectable, Controller, Get, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { PrismaService } from '../../../prisma/prisma.service';
import { RedisService } from '../../../redis/redis.service';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import type { UserPayload } from '../../../common/decorators/current-user.decorator';
import { RequirePermissions } from '../../../common/decorators/permissions.decorator';
import { PermissionGuard } from '../../../common/guards/permission.guard';

@Injectable()
export class DashboardService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redisService: RedisService,
  ) {}

  async getStats(companyId: string | null, isSuperAdmin: boolean) {
    const cacheKey = isSuperAdmin ? 'superadmin' : companyId || 'unknown';
    const cachedStats = await this.redisService.getCache('dashboard', cacheKey);
    if (cachedStats) return cachedStats;

    let stats: any;

    if (isSuperAdmin) {
      const [companiesCount, usersCount, recordsCount, activeSubscriptionsCount] = await Promise.all([
        this.prisma.company.count({ where: { status: 'ACTIVE' } }),
        this.prisma.user.count({ where: { deletedAt: null } }),
        this.prisma.recordEntry.count(),
        this.prisma.subscription.count({ where: { status: 'ACTIVE' } }),
      ]);

      stats = {
        companiesCount,
        usersCount,
        recordsCount,
        activeSubscriptionsCount,
      };
    } else {
      const tenantWhere = { companyId: companyId! };

      const [usersCount, categoriesCount, formsCount, recordsCount, tagsCount, foldersCount] =
        await Promise.all([
          this.prisma.user.count({ where: { companyId: companyId!, deletedAt: null } }),
          this.prisma.category.count({ where: tenantWhere }),
          this.prisma.dynamicForm.count({ where: tenantWhere }),
          this.prisma.recordEntry.count({ where: tenantWhere }),
          this.prisma.tag.count({ where: tenantWhere }),
          this.prisma.folder.count({ where: tenantWhere }),
        ]);

      const activeSubscription = await this.prisma.subscription.findFirst({
        where: { companyId: companyId!, status: 'ACTIVE' },
        include: { plan: true },
      });

      stats = {
        usersCount,
        categoriesCount,
        formsCount,
        recordsCount,
        tagsCount,
        foldersCount,
        subscription: activeSubscription
          ? {
              planName: activeSubscription.plan.name,
              tier: activeSubscription.plan.tier,
              status: activeSubscription.status,
              limits: activeSubscription.plan.limits,
            }
          : null,
      };
    }

    await this.redisService.setCache('dashboard', cacheKey, stats, 60);
    return stats;
  }
}

@ApiTags('Dashboard')
@ApiBearerAuth()
@UseGuards(PermissionGuard)
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('stats')
  @RequirePermissions('dashboard:read')
  @ApiOperation({ summary: 'Get aggregated statistics for tenant dashboard' })
  async getStats(@CurrentUser() user: UserPayload) {
    return this.dashboardService.getStats(
      user.companyId,
      user.role === 'SUPER_ADMIN',
    );
  }
}

import { Module } from '@nestjs/common';
@Module({
  controllers: [DashboardController],
  providers: [DashboardService],
  exports: [DashboardService],
})
export class DashboardModule {}
