import {
  Injectable,
  Controller,
  Get,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  NotFoundException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { PrismaService } from '../../../prisma/prisma.service';
import { RequirePermissions } from '../../../common/decorators/permissions.decorator';
import { PermissionGuard } from '../../../common/guards/permission.guard';
import { Status, Role } from '@azerdatavolt/shared';

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  async getDashboardStats() {
    const [
      totalCompanies,
      activeCompanies,
      pendingSubscriptionRequests,
      pendingEmployeeRequests,
      totalUsers,
      totalRecords,
    ] = await Promise.all([
      this.prisma.company.count(),
      this.prisma.company.count({ where: { status: Status.ACTIVE } }),
      this.prisma.subscriptionRequest.count({ where: { status: Status.PENDING } }),
      this.prisma.employeeRequest.count({ where: { status: Status.PENDING } }),
      this.prisma.user.count({ where: { deletedAt: null } }),
      this.prisma.recordEntry.count(),
    ]);

    return {
      totalCompanies,
      activeCompanies,
      pendingSubscriptionRequests,
      pendingEmployeeRequests,
      totalUsers,
      totalRecords,
    };
  }

  async getCompanies(params: {
    page?: number;
    limit?: number;
    search?: string;
    status?: Status;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }) {
    const page = Math.max(1, Number(params.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(params.limit) || 10));
    const skip = (page - 1) * limit;

    const where: any = {};
    if (params.status) {
      where.status = params.status;
    }
    if (params.search) {
      where.OR = [
        { name: { contains: params.search, mode: 'insensitive' } },
        { email: { contains: params.search, mode: 'insensitive' } },
        { phone: { contains: params.search, mode: 'insensitive' } },
      ];
    }

    const orderBy: any = {};
    const sortField = params.sortBy || 'createdAt';
    const orderDirection = params.sortOrder === 'asc' ? 'asc' : 'desc';

    if (sortField === 'members' || sortField === 'users') {
      orderBy.users = { _count: orderDirection };
    } else if (sortField === 'vault' || sortField === 'records') {
      orderBy.recordEntries = { _count: orderDirection };
    } else if (sortField === 'name' || sortField === 'email' || sortField === 'status' || sortField === 'createdAt') {
      orderBy[sortField] = orderDirection;
    } else {
      orderBy.createdAt = orderDirection;
    }

    const [total, rawData] = await Promise.all([
      this.prisma.company.count({ where }),
      this.prisma.company.findMany({
        where,
        include: {
          subscriptions: { include: { plan: true }, where: { status: 'ACTIVE' } },
          _count: { select: { users: true, recordEntries: true, categories: true } },
        },
        skip,
        take: limit,
        orderBy,
      }),
    ]);

    let data = rawData;
    if (sortField === 'plan') {
      data = [...rawData].sort((a, b) => {
        const planA = a.subscriptions?.[0]?.plan?.name || 'Free';
        const planB = b.subscriptions?.[0]?.plan?.name || 'Free';
        return orderDirection === 'asc'
          ? planA.localeCompare(planB)
          : planB.localeCompare(planA);
      });
    }

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getAllUsers(params: {
    page?: number;
    limit?: number;
    search?: string;
    role?: Role;
    status?: Status;
    companyId?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }) {
    const page = Math.max(1, Number(params.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(params.limit) || 10));
    const skip = (page - 1) * limit;

    const where: any = { deletedAt: null };
    if (params.role) where.role = params.role;
    if (params.status) where.status = params.status;
    if (params.companyId) where.companyId = params.companyId;

    if (params.search) {
      where.OR = [
        { name: { contains: params.search, mode: 'insensitive' } },
        { email: { contains: params.search, mode: 'insensitive' } },
        { company: { name: { contains: params.search, mode: 'insensitive' } } },
      ];
    }

    const orderBy: any = {};
    const sortField = params.sortBy || 'createdAt';
    orderBy[sortField] = params.sortOrder === 'asc' ? 'asc' : 'desc';

    const [total, data] = await Promise.all([
      this.prisma.user.count({ where }),
      this.prisma.user.findMany({
        where,
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          role: true,
          status: true,
          companyId: true,
          company: { select: { id: true, name: true } },
          createdAt: true,
          updatedAt: true,
        },
        skip,
        take: limit,
        orderBy,
      }),
    ]);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getAllSubscriptions(params?: {
    page?: number;
    limit?: number;
    search?: string;
    plan?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }) {
    const page = Math.max(1, Number(params?.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(params?.limit) || 10));
    const skip = (page - 1) * limit;

    const where: any = {};
    if (params?.plan) {
      where.plan = { tier: params.plan };
    }
    if (params?.search) {
      where.OR = [
        { company: { name: { contains: params.search, mode: 'insensitive' } } },
        { company: { email: { contains: params.search, mode: 'insensitive' } } },
        { plan: { name: { contains: params.search, mode: 'insensitive' } } },
      ];
    }

    const orderBy: any = {};
    const sortField = params?.sortBy || 'createdAt';
    if (sortField === 'company') {
      orderBy.company = { name: params?.sortOrder === 'asc' ? 'asc' : 'desc' };
    } else if (sortField === 'plan') {
      orderBy.plan = { name: params?.sortOrder === 'asc' ? 'asc' : 'desc' };
    } else if (sortField === 'price') {
      orderBy.plan = { price: params?.sortOrder === 'asc' ? 'asc' : 'desc' };
    } else if (sortField === 'endDate') {
      orderBy.endDate = params?.sortOrder === 'asc' ? 'asc' : 'desc';
    } else if (sortField === 'status') {
      orderBy.status = params?.sortOrder === 'asc' ? 'asc' : 'desc';
    } else {
      orderBy[sortField] = params?.sortOrder === 'asc' ? 'asc' : 'desc';
    }

    const [total, data] = await Promise.all([
      this.prisma.subscription.count({ where }),
      this.prisma.subscription.findMany({
        where,
        include: {
          company: { select: { id: true, name: true, email: true, status: true } },
          plan: true,
        },
        skip,
        take: limit,
        orderBy,
      }),
    ]);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getAuditLogs(params: {
    page?: number;
    limit?: number;
    search?: string;
    action?: any;
    entity?: any;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }) {
    const page = Math.max(1, Number(params.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(params.limit) || 10));
    const skip = (page - 1) * limit;

    const where: any = {};
    if (params.action) where.action = params.action;
    if (params.entity) where.entity = params.entity;

    if (params.search) {
      where.OR = [
        { user: { name: { contains: params.search, mode: 'insensitive' } } },
        { user: { email: { contains: params.search, mode: 'insensitive' } } },
        { company: { name: { contains: params.search, mode: 'insensitive' } } },
        { ip: { contains: params.search, mode: 'insensitive' } },
      ];
    }

    const orderBy: any = {};
    const sortField = params.sortBy || 'timestamp';
    if (sortField === 'user') {
      orderBy.user = { name: params.sortOrder === 'asc' ? 'asc' : 'desc' };
    } else if (sortField === 'company') {
      orderBy.company = { name: params.sortOrder === 'asc' ? 'asc' : 'desc' };
    } else if (sortField === 'action') {
      orderBy.action = params.sortOrder === 'asc' ? 'asc' : 'desc';
    } else if (sortField === 'entity') {
      orderBy.entity = params.sortOrder === 'asc' ? 'asc' : 'desc';
    } else if (sortField === 'result') {
      orderBy.result = params.sortOrder === 'asc' ? 'asc' : 'desc';
    } else {
      orderBy[sortField] = params.sortOrder === 'asc' ? 'asc' : 'desc';
    }

    const [total, data] = await Promise.all([
      this.prisma.auditLog.count({ where }),
      this.prisma.auditLog.findMany({
        where,
        include: {
          user: { select: { id: true, name: true, email: true } },
          company: { select: { id: true, name: true } },
        },
        skip,
        take: limit,
        orderBy,
      }),
    ]);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async updateCompanyStatus(companyId: string, status: any) {
    const company = await this.prisma.company.update({
      where: { id: companyId },
      data: { status },
    });

    if (status === 'SUSPENDED' || status === 'INACTIVE' || status === 'DELETED') {
      await this.prisma.user.updateMany({
        where: { companyId },
        data: { status },
      });
    } else if (status === 'ACTIVE') {
      await this.prisma.user.updateMany({
        where: { companyId, status: 'SUSPENDED' },
        data: { status: 'ACTIVE' },
      });
    }

    return company;
  }

  async overrideSubscriptionPlan(companyId: string, planId: string) {
    const plan = await this.prisma.subscriptionPlan.findUnique({ where: { id: planId } });
    if (!plan) throw new NotFoundException('Plan not found');

    await this.prisma.subscription.updateMany({
      where: { companyId, status: 'ACTIVE' },
      data: { status: 'CANCELLED' },
    });

    return this.prisma.subscription.create({
      data: {
        companyId,
        planId: plan.id,
        status: 'ACTIVE',
        paymentMethod: 'ADMIN_OVERRIDE',
        startDate: new Date(),
      },
      include: { plan: true },
    });
  }

  async deleteCompany(companyId: string) {
    await this.prisma.company.delete({ where: { id: companyId } });
    return { message: 'Company deleted successfully' };
  }
}

@ApiTags('Admin (Super Admin Only)')
@ApiBearerAuth()
@UseGuards(PermissionGuard)
@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('stats')
  @RequirePermissions('admin:access')
  @ApiOperation({ summary: 'Super Admin: Get platform wide overview metrics' })
  async getStats() {
    return this.adminService.getDashboardStats();
  }

  @Get('companies')
  @RequirePermissions('admin:access')
  @ApiOperation({ summary: 'Super Admin: List all registered companies with pagination, filter, and sorting' })
  async getCompanies(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('search') search?: string,
    @Query('status') status?: Status,
    @Query('sortBy') sortBy?: string,
    @Query('sortOrder') sortOrder?: 'asc' | 'desc',
  ) {
    return this.adminService.getCompanies({
      page,
      limit,
      search,
      status,
      sortBy,
      sortOrder,
    });
  }

  @Get('users')
  @RequirePermissions('admin:access')
  @ApiOperation({ summary: 'Super Admin: List all users across all tenants' })
  async getUsers(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('search') search?: string,
    @Query('role') role?: Role,
    @Query('status') status?: Status,
    @Query('companyId') companyId?: string,
    @Query('sortBy') sortBy?: string,
    @Query('sortOrder') sortOrder?: 'asc' | 'desc',
  ) {
    return this.adminService.getAllUsers({
      page,
      limit,
      search,
      role,
      status,
      companyId,
      sortBy,
      sortOrder,
    });
  }

  @Get('subscriptions')
  @RequirePermissions('admin:access')
  @ApiOperation({ summary: 'Super Admin: List all company subscriptions' })
  async getSubscriptions(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('search') search?: string,
    @Query('plan') plan?: string,
    @Query('sortBy') sortBy?: string,
    @Query('sortOrder') sortOrder?: 'asc' | 'desc',
  ) {
    return this.adminService.getAllSubscriptions({
      page,
      limit,
      search,
      plan,
      sortBy,
      sortOrder,
    });
  }

  @Get('audit')
  @RequirePermissions('admin:access')
  @ApiOperation({ summary: 'Super Admin: Global audit logs' })
  async getAuditLogs(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('search') search?: string,
    @Query('action') action?: any,
    @Query('entity') entity?: any,
    @Query('sortBy') sortBy?: string,
    @Query('sortOrder') sortOrder?: 'asc' | 'desc',
  ) {
    return this.adminService.getAuditLogs({
      page,
      limit,
      search,
      action,
      entity,
      sortBy,
      sortOrder,
    });
  }

  @Put('companies/:id/status')
  @RequirePermissions('admin:access')
  @ApiOperation({ summary: 'Super Admin: Enable or disable a company tenant' })
  async updateStatus(@Param('id') id: string, @Body() dto: { status: string }) {
    return this.adminService.updateCompanyStatus(id, dto.status);
  }

  @Put('companies/:id/subscription')
  @RequirePermissions('admin:access')
  @ApiOperation({ summary: 'Super Admin: Override company subscription plan' })
  async overridePlan(@Param('id') id: string, @Body() dto: { planId: string }) {
    return this.adminService.overrideSubscriptionPlan(id, dto.planId);
  }

  @Delete('companies/:id')
  @RequirePermissions('admin:access')
  @ApiOperation({ summary: 'Super Admin: Permanently delete a company' })
  async deleteCompany(@Param('id') id: string) {
    return this.adminService.deleteCompany(id);
  }
}

import { Module } from '@nestjs/common';
@Module({
  controllers: [AdminController],
  providers: [AdminService],
  exports: [AdminService],
})
export class AdminModule {}
