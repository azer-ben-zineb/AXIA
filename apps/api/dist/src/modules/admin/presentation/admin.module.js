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
exports.AdminModule = exports.AdminController = exports.AdminService = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const prisma_service_1 = require("../../../prisma/prisma.service");
const permissions_decorator_1 = require("../../../common/decorators/permissions.decorator");
const permission_guard_1 = require("../../../common/guards/permission.guard");
let AdminService = class AdminService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getAllCompanies() {
        return this.prisma.company.findMany({
            include: {
                subscriptions: { include: { plan: true }, where: { status: 'ACTIVE' } },
                _count: { select: { users: true, recordEntries: true, categories: true } },
            },
            orderBy: { createdAt: 'desc' },
        });
    }
    async updateCompanyStatus(companyId, status) {
        const company = await this.prisma.company.update({
            where: { id: companyId },
            data: { status },
        });
        if (status === 'SUSPENDED' || status === 'INACTIVE') {
            await this.prisma.user.updateMany({
                where: { companyId },
                data: { status },
            });
        }
        return company;
    }
    async overrideSubscriptionPlan(companyId, planId) {
        const plan = await this.prisma.subscriptionPlan.findUnique({ where: { id: planId } });
        if (!plan)
            throw new common_1.NotFoundException('Plan not found');
        await this.prisma.subscription.updateMany({
            where: { companyId, status: 'ACTIVE' },
            data: { status: 'CANCELLED' },
        });
        return this.prisma.subscription.create({
            data: {
                companyId,
                planId: plan.id,
                status: 'ACTIVE',
                paymentMethod: 'ADMIN_OVERRIDE',
                startDate: new Date(),
            },
            include: { plan: true },
        });
    }
    async deleteCompany(companyId) {
        await this.prisma.company.delete({ where: { id: companyId } });
        return { message: 'Company deleted successfully' };
    }
};
exports.AdminService = AdminService;
exports.AdminService = AdminService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AdminService);
let AdminController = class AdminController {
    constructor(adminService) {
        this.adminService = adminService;
    }
    async getCompanies() {
        return this.adminService.getAllCompanies();
    }
    async updateStatus(id, dto) {
        return this.adminService.updateCompanyStatus(id, dto.status);
    }
    async overridePlan(id, dto) {
        return this.adminService.overrideSubscriptionPlan(id, dto.planId);
    }
    async deleteCompany(id) {
        return this.adminService.deleteCompany(id);
    }
};
exports.AdminController = AdminController;
__decorate([
    (0, common_1.Get)('companies'),
    (0, permissions_decorator_1.RequirePermissions)('admin:access'),
    (0, swagger_1.ApiOperation)({ summary: 'Super Admin: List all registered companies across all tenants' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getCompanies", null);
__decorate([
    (0, common_1.Put)('companies/:id/status'),
    (0, permissions_decorator_1.RequirePermissions)('admin:access'),
    (0, swagger_1.ApiOperation)({ summary: 'Super Admin: Enable or disable a company tenant' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "updateStatus", null);
__decorate([
    (0, common_1.Put)('companies/:id/subscription'),
    (0, permissions_decorator_1.RequirePermissions)('admin:access'),
    (0, swagger_1.ApiOperation)({ summary: 'Super Admin: Override company subscription plan' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "overridePlan", null);
__decorate([
    (0, common_1.Delete)('companies/:id'),
    (0, permissions_decorator_1.RequirePermissions)('admin:access'),
    (0, swagger_1.ApiOperation)({ summary: 'Super Admin: Permanently delete a company' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "deleteCompany", null);
exports.AdminController = AdminController = __decorate([
    (0, swagger_1.ApiTags)('Admin (Super Admin Only)'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(permission_guard_1.PermissionGuard),
    (0, common_1.Controller)('admin'),
    __metadata("design:paramtypes", [AdminService])
], AdminController);
const common_2 = require("@nestjs/common");
let AdminModule = class AdminModule {
};
exports.AdminModule = AdminModule;
exports.AdminModule = AdminModule = __decorate([
    (0, common_2.Module)({
        controllers: [AdminController],
        providers: [AdminService],
        exports: [AdminService],
    })
], AdminModule);
//# sourceMappingURL=admin.module.js.map