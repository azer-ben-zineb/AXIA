"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DashboardModule = exports.DashboardController = exports.DashboardService = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const prisma_service_1 = require("../../../prisma/prisma.service");
const redis_service_1 = require("../../../redis/redis.service");
const current_user_decorator_1 = require("../../../common/decorators/current-user.decorator");
const permissions_decorator_1 = require("../../../common/decorators/permissions.decorator");
const permission_guard_1 = require("../../../common/guards/permission.guard");
let DashboardService = class DashboardService {
    constructor(prisma, redisService) {
        this.prisma = prisma;
        this.redisService = redisService;
    }
    async getStats(companyId, isSuperAdmin) {
        const cacheKey = isSuperAdmin ? 'superadmin' : companyId || 'unknown';
        const cachedStats = await this.redisService.getCache('dashboard', cacheKey);
        if (cachedStats)
            return cachedStats;
        let stats;
        if (isSuperAdmin) {
            const [companiesCount, usersCount, recordsCount, activeSubscriptionsCount] = await Promise.all([
                this.prisma.company.count({ where: { status: 'ACTIVE' } }),
                this.prisma.user.count({ where: { deletedAt: null } }),
                this.prisma.recordEntry.count(),
                this.prisma.subscription.count({ where: { status: 'ACTIVE' } }),
            ]);
            stats = {
                companiesCount,
                usersCount,
                recordsCount,
                activeSubscriptionsCount,
            };
        }
        else {
            const tenantWhere = { companyId: companyId };
            const [usersCount, categoriesCount, formsCount, recordsCount, tagsCount, foldersCount] = await Promise.all([
                this.prisma.user.count({ where: { companyId: companyId, deletedAt: null } }),
                this.prisma.category.count({ where: tenantWhere }),
                this.prisma.dynamicForm.count({ where: tenantWhere }),
                this.prisma.recordEntry.count({ where: tenantWhere }),
                this.prisma.tag.count({ where: tenantWhere }),
                this.prisma.folder.count({ where: tenantWhere }),
            ]);
            const activeSubscription = await this.prisma.subscription.findFirst({
                where: { companyId: companyId, status: 'ACTIVE' },
                include: { plan: true },
            });
            stats = {
                usersCount,
                categoriesCount,
                formsCount,
                recordsCount,
                tagsCount,
                foldersCount,
                subscription: activeSubscription
                    ? {
                        planName: activeSubscription.plan.name,
                        tier: activeSubscription.plan.tier,
                        status: activeSubscription.status,
                        limits: activeSubscription.plan.limits,
                    }
                    : null,
            };
        }
        await this.redisService.setCache('dashboard', cacheKey, stats, 60);
        return stats;
    }
};
exports.DashboardService = DashboardService;
exports.DashboardService = DashboardService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        redis_service_1.RedisService])
], DashboardService);
let DashboardController = class DashboardController {
    constructor(dashboardService) {
        this.dashboardService = dashboardService;
    }
    async getStats(user) {
        return this.dashboardService.getStats(user.companyId, user.role === 'SUPER_ADMIN');
    }
};
exports.DashboardController = DashboardController;
__decorate([
    (0, common_1.Get)('stats'),
    (0, permissions_decorator_1.RequirePermissions)('dashboard:read'),
    (0, swagger_1.ApiOperation)({ summary: 'Get aggregated statistics for tenant dashboard' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], DashboardController.prototype, "getStats", null);
exports.DashboardController = DashboardController = __decorate([
    (0, swagger_1.ApiTags)('Dashboard'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(permission_guard_1.PermissionGuard),
    (0, common_1.Controller)('dashboard'),
    __metadata("design:paramtypes", [DashboardService])
], DashboardController);
const common_2 = require("@nestjs/common");
let DashboardModule = class DashboardModule {
};
exports.DashboardModule = DashboardModule;
exports.DashboardModule = DashboardModule = __decorate([
    (0, common_2.Module)({
        controllers: [DashboardController],
        providers: [DashboardService],
        exports: [DashboardService],
    })
], DashboardModule);
//# sourceMappingURL=dashboard.module.js.map