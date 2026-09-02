import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiResponse,
} from '@nestjs/swagger';
import { EmployeeRequestsService } from './employee-requests.service';
import {
  CreateEmployeeRequestDto,
  RejectEmployeeRequestDto,
} from './employee-requests.dto';
import { CurrentUser, UserPayload } from '../../common/decorators/current-user.decorator';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { PermissionGuard } from '../../common/guards/permission.guard';
import { Status, Role } from '@azerdatavolt/shared';

@ApiTags('Employee Requests')
@ApiBearerAuth()
@UseGuards(PermissionGuard)
@Controller('employee-requests')
export class EmployeeRequestsController {
  constructor(
    private readonly employeeRequestsService: EmployeeRequestsService,
  ) {}

  @RequirePermissions('employee_requests:create')
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Company Admin: Submit request to add a new employee' })
  @ApiResponse({ status: 201, description: 'Employee request submitted' })
  async create(
    @Body() dto: CreateEmployeeRequestDto,
    @CurrentUser() user: UserPayload,
  ) {
    return this.employeeRequestsService.create(dto, user);
  }

  @RequirePermissions('employee_requests:read')
  @Get()
  @ApiOperation({ summary: 'List employee requests (Company Admin sees company requests, Super Admin sees all)' })
  async findAll(
    @CurrentUser() user: UserPayload,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('status') status?: Status,
    @Query('companyId') companyId?: string,
    @Query('search') search?: string,
    @Query('sortBy') sortBy?: string,
    @Query('sortOrder') sortOrder?: 'asc' | 'desc',
  ) {
    const isSuperAdmin = user.role === Role.SUPER_ADMIN;
    return this.employeeRequestsService.findAll({
      page,
      limit,
      status,
      companyId: isSuperAdmin ? companyId : user.companyId,
      search,
      sortBy,
      sortOrder,
      isSuperAdmin,
    });
  }

  @RequirePermissions('employee_requests:manage')
  @Post(':id/approve')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Super Admin: Approve employee request and generate 1-hour activation link' })
  async approve(
    @Param('id') id: string,
    @CurrentUser() user: UserPayload,
  ) {
    return this.employeeRequestsService.approve(id, user.id);
  }

  @RequirePermissions('employee_requests:manage')
  @Post(':id/reject')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Super Admin: Reject employee request' })
  async reject(
    @Param('id') id: string,
    @Body() dto: RejectEmployeeRequestDto,
    @CurrentUser() user: UserPayload,
  ) {
    return this.employeeRequestsService.reject(id, dto, user.id);
  }
}
