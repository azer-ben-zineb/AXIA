"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const core_1 = require("@nestjs/core");
const throttler_1 = require("@nestjs/throttler");
const prisma_module_1 = require("./prisma/prisma.module");
const redis_module_1 = require("./redis/redis.module");
const auth_module_1 = require("./modules/auth/presentation/auth.module");
const users_module_1 = require("./modules/users/presentation/users.module");
const companies_module_1 = require("./modules/companies/presentation/companies.module");
const categories_module_1 = require("./modules/categories/presentation/categories.module");
const dynamic_forms_module_1 = require("./modules/dynamic-forms/presentation/dynamic-forms.module");
const records_module_1 = require("./modules/records/presentation/records.module");
const tags_module_1 = require("./modules/tags/presentation/tags.module");
const folders_module_1 = require("./modules/folders/presentation/folders.module");
const dashboard_module_1 = require("./modules/dashboard/presentation/dashboard.module");
const subscriptions_module_1 = require("./modules/subscriptions/presentation/subscriptions.module");
const history_module_1 = require("./modules/history/presentation/history.module");
const notifications_module_1 = require("./modules/notifications/presentation/notifications.module");
const admin_module_1 = require("./modules/admin/presentation/admin.module");
const jwt_auth_guard_1 = require("./common/guards/jwt-auth.guard");
const permission_guard_1 = require("./common/guards/permission.guard");
const http_exception_filter_1 = require("./common/filters/http-exception.filter");
const transform_interceptor_1 = require("./common/interceptors/transform.interceptor");
const tenant_interceptor_1 = require("./common/interceptors/tenant.interceptor");
const csrf_guard_1 = require("./common/guards/csrf.guard");
const plan_limit_guard_1 = require("./common/guards/plan-limit.guard");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({
                isGlobal: true,
                envFilePath: ['.env', '../../.env'],
            }),
            throttler_1.ThrottlerModule.forRootAsync({
                inject: [config_1.ConfigService],
                useFactory: (configService) => ({
                    throttlers: [
                        {
                            ttl: configService.get('THROTTLE_TTL', 60) * 1000,
                            limit: configService.get('THROTTLE_LIMIT', 100),
                        },
                    ],
                }),
            }),
            prisma_module_1.PrismaModule,
            redis_module_1.RedisModule,
            auth_module_1.AuthModule,
            users_module_1.UsersModule,
            companies_module_1.CompaniesModule,
            categories_module_1.CategoriesModule,
            dynamic_forms_module_1.DynamicFormsModule,
            records_module_1.RecordsModule,
            tags_module_1.TagsModule,
            folders_module_1.FoldersModule,
            dashboard_module_1.DashboardModule,
            subscriptions_module_1.SubscriptionsModule,
            history_module_1.HistoryModule,
            notifications_module_1.NotificationsModule,
            admin_module_1.AdminModule,
        ],
        providers: [
            {
                provide: core_1.APP_GUARD,
                useClass: jwt_auth_guard_1.JwtAuthGuard,
            },
            {
                provide: core_1.APP_GUARD,
                useClass: csrf_guard_1.CsrfGuard,
            },
            {
                provide: core_1.APP_GUARD,
                useClass: permission_guard_1.PermissionGuard,
            },
            {
                provide: core_1.APP_GUARD,
                useClass: plan_limit_guard_1.PlanLimitGuard,
            },
            {
                provide: core_1.APP_GUARD,
                useClass: throttler_1.ThrottlerGuard,
            },
            {
                provide: core_1.APP_FILTER,
                useClass: http_exception_filter_1.HttpExceptionFilter,
            },
            {
                provide: core_1.APP_INTERCEPTOR,
                useClass: tenant_interceptor_1.TenantInterceptor,
            },
            {
                provide: core_1.APP_INTERCEPTOR,
                useClass: transform_interceptor_1.TransformInterceptor,
            },
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map