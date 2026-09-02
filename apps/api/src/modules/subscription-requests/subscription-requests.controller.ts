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
import { SubscriptionRequestsService } from './subscription-requests.service';
import {
  CreateSubscriptionRequestDto,
  RejectSubscriptionRequestDto,
} from './subscription-requests.dto';
import { Public } from '../../common/decorators/public.decorator';
import { CurrentUser, UserPayload } from '../../common/decorators/current-user.decorator';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { PermissionGuard } from '../../common/guards/permission.guard';
import { Status } from '@azerdatavolt/shared';

@ApiTags('Subscription Requests')
@Controller('subscription-requests')
export class SubscriptionRequestsController {
  constructor(
    private readonly subscriptionRequestsService: SubscriptionRequestsService,
  ) {}

  @Public()
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Public: Submit a new company subscription request with banking details' })
  @ApiResponse({ status: 201, description: 'Subscription request submitted successfully' })
  async create(@Body() dto: CreateSubscriptionRequestDto) {
    return this.subscriptionRequestsService.create(dto);
  }

  @ApiBearerAuth()
  @UseGuards(PermissionGuard)
  @RequirePermissions('subscription_requests:read')
  @Get()
  @ApiOperation({ summary: 'Super Admin: List all subscription requests with pagination, filter, and sorting' })
  async findAll(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('status') status?: Status,
    @Query('search') search?: string,
    @Query('sortBy') sortBy?: string,
    @Query('sortOrder') sortOrder?: 'asc' | 'desc',
  ) {
    return this.subscriptionRequestsService.findAll({
      page,
      limit,
      status,
      search,
      sortBy,
      sortOrder,
    });
  }

  @ApiBearerAuth()
  @UseGuards(PermissionGuard)
  @RequirePermissions('subscription_requests:read')
  @Get(':id')
  @ApiOperation({ summary: 'Super Admin: Get single subscription request details' })
  async findOne(@Param('id') id: string) {
    return this.subscriptionRequestsService.findOne(id);
  }

  @ApiBearerAuth()
  @UseGuards(PermissionGuard)
  @RequirePermissions('subscription_requests:manage')
  @Post(':id/approve')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Super Admin: Approve subscription request, activate company, and generate 1-hour activation link' })
  async approve(
    @Param('id') id: string,
    @CurrentUser() user: UserPayload,
  ) {
    return this.subscriptionRequestsService.approve(id, user.id);
  }

  @ApiBearerAuth()
  @UseGuards(PermissionGuard)
  @RequirePermissions('subscription_requests:manage')
  @Post(':id/reject')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Super Admin: Reject subscription request' })
  async reject(
    @Param('id') id: string,
    @Body() dto: RejectSubscriptionRequestDto,
    @CurrentUser() user: UserPayload,
  ) {
    return this.subscriptionRequestsService.reject(id, dto, user.id);
  }
}
