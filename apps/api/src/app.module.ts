import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD, APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';

import { PrismaModule } from './prisma/prisma.module';
import { RedisModule } from './redis/redis.module';

import { AuthModule } from './modules/auth/presentation/auth.module';
import { UsersModule } from './modules/users/presentation/users.module';
import { CompaniesModule } from './modules/companies/presentation/companies.module';
import { CategoriesModule } from './modules/categories/presentation/categories.module';
import { DynamicFormsModule } from './modules/dynamic-forms/presentation/dynamic-forms.module';
import { RecordsModule } from './modules/records/presentation/records.module';
import { DashboardModule } from './modules/dashboard/presentation/dashboard.module';
import { SubscriptionsModule } from './modules/subscriptions/presentation/subscriptions.module';
import { HistoryModule } from './modules/history/presentation/history.module';
import { NotificationsModule } from './modules/notifications/presentation/notifications.module';
import { AdminModule } from './modules/admin/presentation/admin.module';
import { SubscriptionRequestsModule } from './modules/subscription-requests/subscription-requests.module';
import { EmployeeRequestsModule } from './modules/employee-requests/employee-requests.module';

import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { PermissionGuard } from './common/guards/permission.guard';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { TenantInterceptor } from './common/interceptors/tenant.interceptor';

import { CsrfGuard } from './common/guards/csrf.guard';
import { PlanLimitGuard } from './common/guards/plan-limit.guard';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '../../.env'],
    }),
    ThrottlerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        throttlers: [
          {
            ttl: configService.get<number>('THROTTLE_TTL', 60) * 1000,
            limit: configService.get<number>('THROTTLE_LIMIT', 100),
          },
        ],
      }),
    }),
    PrismaModule,
    RedisModule,
    AuthModule,
    UsersModule,
    CompaniesModule,
    CategoriesModule,
    DynamicFormsModule,
    RecordsModule,
    DashboardModule,
    SubscriptionsModule,
    HistoryModule,
    NotificationsModule,
    AdminModule,
    SubscriptionRequestsModule,
    EmployeeRequestsModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: CsrfGuard,
    },
    {
      provide: APP_GUARD,
      useClass: PermissionGuard,
    },
    {
      provide: APP_GUARD,
      useClass: PlanLimitGuard,
    },
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: TenantInterceptor,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: TransformInterceptor,
    },
  ],
})
export class AppModule {}
