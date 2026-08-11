import { Injectable, Controller, Get, Post, Put, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { PrismaService } from '../../../prisma/prisma.service';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import type { UserPayload } from '../../../common/decorators/current-user.decorator';
import { RequirePermissions } from '../../../common/decorators/permissions.decorator';
import { PermissionGuard } from '../../../common/guards/permission.guard';

@Injectable()
export class TagsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(companyId: string) {
    return this.prisma.tag.findMany({
      where: { companyId },
      include: { _count: { select: { records: true } } },
      orderBy: { name: 'asc' },
    });
  }

  async create(data: { name: string; color: string; companyId: string }) {
    return this.prisma.tag.create({ data });
  }

  async update(id: string, companyId: string, data: { name?: string; color?: string }) {
    return this.prisma.tag.update({
      where: { id, companyId },
      data,
    });
  }

  async remove(id: string, companyId: string) {
    await this.prisma.tag.delete({ where: { id, companyId } });
    return { message: 'Tag deleted successfully' };
  }
}

@ApiTags('Tags')
@ApiBearerAuth()
@UseGuards(PermissionGuard)
@Controller('tags')
export class TagsController {
  constructor(private readonly tagsService: TagsService) {}

  @Get()
  @RequirePermissions('tags:read')
  @ApiOperation({ summary: 'Get all tags for tenant' })
  async findAll(@CurrentUser() user: UserPayload) {
    return this.tagsService.findAll(user.companyId!);
  }

  @Post()
  @RequirePermissions('tags:create')
  @ApiOperation({ summary: 'Create a new tag' })
  async create(@Body() dto: any, @CurrentUser() user: UserPayload) {
    return this.tagsService.create({ ...dto, companyId: user.companyId! });
  }

  @Put(':id')
  @RequirePermissions('tags:update')
  @ApiOperation({ summary: 'Update tag' })
  async update(@Param('id') id: string, @Body() dto: any, @CurrentUser() user: UserPayload) {
    return this.tagsService.update(id, user.companyId!, dto);
  }

  @Delete(':id')
  @RequirePermissions('tags:delete')
  @ApiOperation({ summary: 'Delete tag' })
  async remove(@Param('id') id: string, @CurrentUser() user: UserPayload) {
    return this.tagsService.remove(id, user.companyId!);
  }
}

import { Module } from '@nestjs/common';
@Module({
  controllers: [TagsController],
  providers: [TagsService],
  exports: [TagsService],
})
export class TagsModule {}
