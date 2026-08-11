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
import { DynamicFormsService } from '../application/use-cases/dynamic-forms.service';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import type { UserPayload } from '../../../common/decorators/current-user.decorator';
import { RequirePermissions } from '../../../common/decorators/permissions.decorator';
import { PermissionGuard } from '../../../common/guards/permission.guard';
import { CheckPlanLimit } from '../../../common/guards/plan-limit.guard';

@ApiTags('Dynamic Forms')
@ApiBearerAuth()
@UseGuards(PermissionGuard)
@Controller('forms')
export class DynamicFormsController {
  constructor(private readonly dynamicFormsService: DynamicFormsService) {}

  @Get()
  @RequirePermissions('forms:read')
  @ApiOperation({ summary: 'List all dynamic forms for tenant' })
  async findAll(
    @CurrentUser() user: UserPayload,
    @Query('categoryId') categoryId?: string,
  ) {
    return this.dynamicFormsService.findAll(user.companyId!, categoryId);
  }

  @Get(':id')
  @RequirePermissions('forms:read')
  @ApiOperation({ summary: 'Get dynamic form structure by ID' })
  async findOne(@Param('id') id: string, @CurrentUser() user: UserPayload) {
    return this.dynamicFormsService.findOne(id, user.companyId!);
  }

  @Post()
  @RequirePermissions('forms:create')
  @CheckPlanLimit('forms')
  @ApiOperation({ summary: 'Create a new dynamic form with fields' })
  async create(@Body() dto: any, @CurrentUser() user: UserPayload) {
    return this.dynamicFormsService.create({
      ...dto,
      companyId: user.companyId!,
    });
  }

  @Put(':id')
  @RequirePermissions('forms:update')
  @ApiOperation({ summary: 'Update dynamic form definition' })
  async update(
    @Param('id') id: string,
    @Body() dto: any,
    @CurrentUser() user: UserPayload,
  ) {
    return this.dynamicFormsService.update(id, user.companyId!, dto);
  }

  @Delete(':id')
  @RequirePermissions('forms:delete')
  @ApiOperation({ summary: 'Delete dynamic form' })
  async remove(@Param('id') id: string, @CurrentUser() user: UserPayload) {
    return this.dynamicFormsService.remove(id, user.companyId!);
  }
}
