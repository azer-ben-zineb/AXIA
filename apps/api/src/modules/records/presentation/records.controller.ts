import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { RecordsService } from '../application/use-cases/records.service';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import type { UserPayload } from '../../../common/decorators/current-user.decorator';
import { RequirePermissions } from '../../../common/decorators/permissions.decorator';
import { PermissionGuard } from '../../../common/guards/permission.guard';
import { CheckPlanLimit } from '../../../common/guards/plan-limit.guard';

@ApiTags('Records')
@ApiBearerAuth()
@UseGuards(PermissionGuard)
@Controller('records')
export class RecordsController {
  constructor(private readonly recordsService: RecordsService) {}

  @Get()
  @RequirePermissions('records:read')
  @ApiOperation({ summary: 'Search and filter vault records for tenant' })
  async findAll(
    @CurrentUser() user: UserPayload,
    @Query('page') page = 1,
    @Query('limit') limit = 20,
    @Query('q') search?: string,
    @Query('categoryId') categoryId?: string,
    @Query('formId') formId?: string,
    @Query('folderId') folderId?: string,
    @Query('tagIds') tagIds?: string,
  ) {
    const parsedTagIds = tagIds ? tagIds.split(',') : undefined;
    return this.recordsService.findAll({
      companyId: user.companyId!,
      page: Number(page),
      limit: Number(limit),
      search,
      categoryId,
      formId,
      folderId,
      tagIds: parsedTagIds,
    });
  }

  @Get('export')
  @RequirePermissions('records:read')
  @ApiOperation({ summary: 'Export vault records as JSON or CSV' })
  async exportRecords(
    @CurrentUser() user: UserPayload,
    @Query('format') format: 'json' | 'csv' = 'json',
  ) {
    return this.recordsService.exportRecords(user.companyId!, format);
  }

  @Post('import')
  @RequirePermissions('records:create')
  @ApiOperation({ summary: 'Bulk import vault records' })
  async importRecords(
    @CurrentUser() user: UserPayload,
    @Body() dto: { items: Array<{ title: string; formId: string; values: any }> },
  ) {
    return this.recordsService.importRecords(user.companyId!, user.id, dto.items || []);
  }

  @Get(':id')
  @RequirePermissions('records:read')
  @ApiOperation({ summary: 'Get record details by ID' })
  async findOne(@Param('id') id: string, @CurrentUser() user: UserPayload) {
    return this.recordsService.findOne(id, user.companyId!);
  }

  @Post()
  @RequirePermissions('records:create')
  @CheckPlanLimit('records')
  @ApiOperation({ summary: 'Create a new vault record entry' })
  async create(@Body() dto: any, @CurrentUser() user: UserPayload) {
    return this.recordsService.create({
      ...dto,
      companyId: user.companyId!,
      userId: user.id,
    });
  }

  @Put(':id')
  @RequirePermissions('records:update')
  @ApiOperation({ summary: 'Update vault record entry' })
  async update(
    @Param('id') id: string,
    @Body() dto: any,
    @CurrentUser() user: UserPayload,
  ) {
    return this.recordsService.update(id, user.companyId!, dto);
  }

  @Delete(':id')
  @RequirePermissions('records:delete')
  @ApiOperation({ summary: 'Delete vault record entry' })
  async remove(@Param('id') id: string, @CurrentUser() user: UserPayload) {
    return this.recordsService.remove(id, user.companyId!);
  }
}
