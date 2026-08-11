import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { CategoriesService } from '../application/use-cases/categories.service';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import type { UserPayload } from '../../../common/decorators/current-user.decorator';
import { RequirePermissions } from '../../../common/decorators/permissions.decorator';
import { PermissionGuard } from '../../../common/guards/permission.guard';

@ApiTags('Categories')
@ApiBearerAuth()
@UseGuards(PermissionGuard)
@Controller('categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Get()
  @RequirePermissions('categories:read')
  @ApiOperation({ summary: 'Get all categories and subcategories for tenant' })
  async findAll(@CurrentUser() user: UserPayload) {
    return this.categoriesService.findAll(user.companyId!);
  }

  @Get(':id')
  @RequirePermissions('categories:read')
  @ApiOperation({ summary: 'Get category details by ID' })
  async findOne(@Param('id') id: string, @CurrentUser() user: UserPayload) {
    return this.categoriesService.findOne(id, user.companyId!);
  }

  @Post()
  @RequirePermissions('categories:create')
  @ApiOperation({ summary: 'Create a new category or subcategory' })
  async create(@Body() dto: any, @CurrentUser() user: UserPayload) {
    return this.categoriesService.create({
      ...dto,
      companyId: user.companyId!,
    });
  }

  @Put(':id')
  @RequirePermissions('categories:update')
  @ApiOperation({ summary: 'Update category' })
  async update(
    @Param('id') id: string,
    @Body() dto: any,
    @CurrentUser() user: UserPayload,
  ) {
    return this.categoriesService.update(id, user.companyId!, dto);
  }

  @Delete(':id')
  @RequirePermissions('categories:delete')
  @ApiOperation({ summary: 'Delete category' })
  async remove(@Param('id') id: string, @CurrentUser() user: UserPayload) {
    return this.categoriesService.remove(id, user.companyId!);
  }
}
