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

  async getStats(companyId: string) {
    const cacheKey = companyId || 'unknown';
    const cachedStats = await this.redisService.getCache('dashboard', cacheKey);
    if (cachedStats) return cachedStats;

    const tenantWhere = { companyId };

    const [usersCount, categoriesCount, formsCount, recordsCount, tagsCount, foldersCount] =
      await Promise.all([
        this.prisma.user.count({ where: { companyId, deletedAt: null } }),
        this.prisma.category.count({ where: tenantWhere }),
        this.prisma.dynamicForm.count({ where: tenantWhere }),
        this.prisma.recordEntry.count({ where: tenantWhere }),
        this.prisma.tag.count({ where: tenantWhere }),
        this.prisma.folder.count({ where: tenantWhere }),
      ]);

    const activeSubscription = await this.prisma.subscription.findFirst({
      where: { companyId, status: 'ACTIVE' },
      include: { plan: true },
    });

    const stats = {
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
    return this.dashboardService.getStats(user.companyId!);
  }
}

import { Module } from '@nestjs/common';
@Module({
  controllers: [DashboardController],
  providers: [DashboardService],
  exports: [DashboardService],
})
export class DashboardModule {}
