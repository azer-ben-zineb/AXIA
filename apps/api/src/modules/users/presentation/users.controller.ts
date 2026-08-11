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
import { UsersService } from '../application/use-cases/users.service';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import type { UserPayload } from '../../../common/decorators/current-user.decorator';
import { RequirePermissions } from '../../../common/decorators/permissions.decorator';
import { PermissionGuard } from '../../../common/guards/permission.guard';
import { CheckPlanLimit } from '../../../common/guards/plan-limit.guard';

@ApiTags('Users')
@ApiBearerAuth()
@UseGuards(PermissionGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @RequirePermissions('users:read')
  @ApiOperation({ summary: 'List all users for current company' })
  async findAll(
    @CurrentUser() user: UserPayload,
    @Query('page') page = 1,
    @Query('limit') limit = 20,
    @Query('search') search?: string,
  ) {
    return this.usersService.findAll({
      companyId: user.role === 'SUPER_ADMIN' ? null : user.companyId,
      page: Number(page),
      limit: Number(limit),
      search,
    });
  }

  @Get(':id')
  @RequirePermissions('users:read')
  @ApiOperation({ summary: 'Get user details by ID' })
  async findOne(@Param('id') id: string, @CurrentUser() user: UserPayload) {
    return this.usersService.findOne(
      id,
      user.role === 'SUPER_ADMIN' ? null : user.companyId,
    );
  }

  @Post()
  @RequirePermissions('users:create')
  @CheckPlanLimit('users')
  @ApiOperation({ summary: 'Create a new user in current company' })
  async create(@Body() dto: any, @CurrentUser() user: UserPayload) {
    return this.usersService.create({
      ...dto,
      companyId: user.companyId!,
    });
  }

  @Put(':id')
  @RequirePermissions('users:update')
  @ApiOperation({ summary: 'Update user details' })
  async update(
    @Param('id') id: string,
    @Body() dto: any,
    @CurrentUser() user: UserPayload,
  ) {
    return this.usersService.update(
      id,
      dto,
      user.role === 'SUPER_ADMIN' ? null : user.companyId,
    );
  }

  @Delete(':id')
  @RequirePermissions('users:delete')
  @ApiOperation({ summary: 'Delete user (soft delete for Admin, hard delete for Super Admin)' })
  async remove(@Param('id') id: string, @CurrentUser() user: UserPayload) {
    return this.usersService.remove(id, user);
  }
}
