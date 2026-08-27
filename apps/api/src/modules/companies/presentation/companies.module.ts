import { Injectable, Controller, Get, Put, Body, UseGuards, NotFoundException, ForbiddenException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { PrismaService } from '../../../prisma/prisma.service';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import type { UserPayload } from '../../../common/decorators/current-user.decorator';
import { RequirePermissions } from '../../../common/decorators/permissions.decorator';
import { PermissionGuard } from '../../../common/guards/permission.guard';

@Injectable()
export class CompaniesService {
  constructor(private readonly prisma: PrismaService) {}

  async findOne(id: string) {
    const company = await this.prisma.company.findUnique({
      where: { id },
      include: {
        subscriptions: { include: { plan: true }, where: { status: 'ACTIVE' } },
        _count: { select: { users: true, recordEntries: true, categories: true } },
      },
    });
    if (!company) throw new NotFoundException('Company not found');
    return company;
  }

  async update(id: string, data: any) {
    return this.prisma.company.update({
      where: { id },
      data: {
        name: data.name,
        email: data.email,
        phone: data.phone,
        website: data.website,
        address: data.address,
        logo: data.logo,
        country: data.country,
        currency: data.currency,
        language: data.language,
      },
    });
  }
}

@ApiTags('Companies')
@ApiBearerAuth()
@UseGuards(PermissionGuard)
@Controller('companies')
export class CompaniesController {
  constructor(private readonly companiesService: CompaniesService) {}

  @Get('current')
  @RequirePermissions('companies:read')
  @ApiOperation({ summary: 'Get current company profile' })
  async getCurrent(@CurrentUser() user: UserPayload) {
    if (!user.companyId) throw new ForbiddenException('Super Admin has no company');
    return this.companiesService.findOne(user.companyId);
  }

  @Get('my-company')
  @RequirePermissions('companies:read')
  @ApiOperation({ summary: 'Get current company profile alias' })
  async getMyCompany(@CurrentUser() user: UserPayload) {
    if (!user.companyId) throw new ForbiddenException('Super Admin has no company');
    return this.companiesService.findOne(user.companyId);
  }

  @Put('current')
  @RequirePermissions('companies:update')
  @ApiOperation({ summary: 'Update current company profile' })
  async updateCurrent(@CurrentUser() user: UserPayload, @Body() dto: any) {
    if (!user.companyId) throw new ForbiddenException('Super Admin has no company');
    return this.companiesService.update(user.companyId, dto);
  }
}

import { Module } from '@nestjs/common';
@Module({
  controllers: [CompaniesController],
  providers: [CompaniesService],
  exports: [CompaniesService],
})
export class CompaniesModule {}
