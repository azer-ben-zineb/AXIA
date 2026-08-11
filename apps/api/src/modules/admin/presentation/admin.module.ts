import { Injectable, Controller, Get, Put, Delete, Body, Param, UseGuards, NotFoundException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { PrismaService } from '../../../prisma/prisma.service';
import { CurrentUser, UserPayload } from '../../../common/decorators/current-user.decorator';
import { RequirePermissions } from '../../../common/decorators/permissions.decorator';
import { PermissionGuard } from '../../../common/guards/permission.guard';

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  async getAllCompanies() {
    return this.prisma.company.findMany({
      include: {
        subscriptions: { include: { plan: true }, where: { status: 'ACTIVE' } },
        _count: { select: { users: true, recordEntries: true, categories: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateCompanyStatus(companyId: string, status: any) {
    const company = await this.prisma.company.update({
      where: { id: companyId },
      data: { status },
    });

    // If company is suspended or inactive, update company's users
    if (status === 'SUSPENDED' || status === 'INACTIVE') {
      await this.prisma.user.updateMany({
        where: { companyId },
        data: { status },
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

  @Get('companies')
  @RequirePermissions('admin:access')
  @ApiOperation({ summary: 'Super Admin: List all registered companies across all tenants' })
  async getCompanies() {
    return this.adminService.getAllCompanies();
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
