import { Injectable, Controller, Get, Post, Put, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { PrismaService } from '../../../prisma/prisma.service';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import type { UserPayload } from '../../../common/decorators/current-user.decorator';
import { RequirePermissions } from '../../../common/decorators/permissions.decorator';
import { PermissionGuard } from '../../../common/guards/permission.guard';

@Injectable()
export class FoldersService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(companyId: string) {
    return this.prisma.folder.findMany({
      where: { companyId },
      include: {
        children: true,
        _count: { select: { recordEntries: true } },
      },
      orderBy: { name: 'asc' },
    });
  }

  async create(data: { name: string; parentId?: string | null; companyId: string }) {
    return this.prisma.folder.create({ data });
  }

  async update(id: string, companyId: string, data: { name?: string; parentId?: string | null }) {
    return this.prisma.folder.update({
      where: { id, companyId },
      data,
    });
  }

  async remove(id: string, companyId: string) {
    await this.prisma.folder.delete({ where: { id, companyId } });
    return { message: 'Folder deleted successfully' };
  }
}

@ApiTags('Folders')
@ApiBearerAuth()
@UseGuards(PermissionGuard)
@Controller('folders')
export class FoldersController {
  constructor(private readonly foldersService: FoldersService) {}

  @Get()
  @RequirePermissions('folders:read')
  @ApiOperation({ summary: 'Get folder tree for tenant' })
  async findAll(@CurrentUser() user: UserPayload) {
    return this.foldersService.findAll(user.companyId!);
  }

  @Post()
  @RequirePermissions('folders:create')
  @ApiOperation({ summary: 'Create a new folder' })
  async create(@Body() dto: any, @CurrentUser() user: UserPayload) {
    return this.foldersService.create({ ...dto, companyId: user.companyId! });
  }

  @Put(':id')
  @RequirePermissions('folders:update')
  @ApiOperation({ summary: 'Update folder' })
  async update(@Param('id') id: string, @Body() dto: any, @CurrentUser() user: UserPayload) {
    return this.foldersService.update(id, user.companyId!, dto);
  }

  @Delete(':id')
  @RequirePermissions('folders:delete')
  @ApiOperation({ summary: 'Delete folder' })
  async remove(@Param('id') id: string, @CurrentUser() user: UserPayload) {
    return this.foldersService.remove(id, user.companyId!);
  }
}

import { Module } from '@nestjs/common';
@Module({
  controllers: [FoldersController],
  providers: [FoldersService],
  exports: [FoldersService],
})
export class FoldersModule {}
