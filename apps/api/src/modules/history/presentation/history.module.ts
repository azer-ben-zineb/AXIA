import { Injectable, Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { PrismaService } from '../../../prisma/prisma.service';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import type { UserPayload } from '../../../common/decorators/current-user.decorator';
import { RequirePermissions } from '../../../common/decorators/permissions.decorator';
import { PermissionGuard } from '../../../common/guards/permission.guard';

@Injectable()
export class HistoryService {
  constructor(private readonly prisma: PrismaService) {}

  async getAuditLogs(params: {
    companyId: string | null;
    page: number;
    limit: number;
    entity?: string;
    action?: string;
    type?: 'security' | 'business' | 'all';
  }) {
    const { companyId, page, limit, entity, action, type } = params;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (companyId) {
      where.companyId = companyId;
    }
    if (entity) {
      where.entity = entity;
    }
    if (action) {
      where.action = action;
    }

    if (type === 'security') {
      where.action = { in: ['LOGIN', 'LOGOUT', 'PASSWORD_RESET', 'UNAUTHORIZED_ACCESS', 'TOKEN_REVOKED'] };
    } else if (type === 'business') {
      where.action = { in: ['CREATE', 'UPDATE', 'DELETE', 'EXPORT', 'IMPORT'] };
    }

    const [logs, total] = await Promise.all([
      this.prisma.auditLog.findMany({
        where,
        skip,
        take: limit,
        include: {
          user: { select: { id: true, name: true, email: true } },
          company: { select: { id: true, name: true } },
        },
        orderBy: { timestamp: 'desc' },
      }),
      this.prisma.auditLog.count({ where }),
    ]);

    return {
      logs,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}

@ApiTags('Audit & History')
@ApiBearerAuth()
@UseGuards(PermissionGuard)
@Controller('history')
export class HistoryController {
  constructor(private readonly historyService: HistoryService) {}

  @Get()
  @RequirePermissions('audit:read')
  @ApiOperation({ summary: 'Get paginated audit logs for company or global (Super Admin)' })
  async getLogs(
    @CurrentUser() user: UserPayload,
    @Query('page') page = 1,
    @Query('limit') limit = 20,
    @Query('entity') entity?: string,
    @Query('action') action?: string,
    @Query('type') type?: 'security' | 'business' | 'all',
  ) {
    return this.historyService.getAuditLogs({
      companyId: user.role === 'SUPER_ADMIN' ? null : user.companyId,
      page: Number(page),
      limit: Number(limit),
      entity,
      action,
      type,
    });
  }
}

import { Module } from '@nestjs/common';
@Module({
  controllers: [HistoryController],
  providers: [HistoryService],
  exports: [HistoryService],
})
export class HistoryModule {}
