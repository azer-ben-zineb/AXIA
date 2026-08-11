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
exports.SubscriptionsModule = exports.SubscriptionsController = exports.SubscriptionsService = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const prisma_service_1 = require("../../../prisma/prisma.service");
const current_user_decorator_1 = require("../../../common/decorators/current-user.decorator");
const permissions_decorator_1 = require("../../../common/decorators/permissions.decorator");
const permission_guard_1 = require("../../../common/guards/permission.guard");
let SubscriptionsService = class SubscriptionsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getPlans() {
        return this.prisma.subscriptionPlan.findMany({
            where: { isActive: true },
            orderBy: { price: 'asc' },
        });
    }
    async getCurrentSubscription(companyId) {
        const sub = await this.prisma.subscription.findFirst({
            where: { companyId, status: 'ACTIVE' },
            include: { plan: true, payments: { orderBy: { createdAt: 'desc' } } },
        });
        if (!sub)
            throw new common_1.NotFoundException('No active subscription found');
        return sub;
    }
    async simulatePaymentAndSubscribe(companyId, planId, paymentMethod) {
        const plan = await this.prisma.subscriptionPlan.findUnique({ where: { id: planId } });
        if (!plan)
            throw new common_1.NotFoundException('Plan not found');
        return this.prisma.$transaction(async (tx) => {
            await tx.subscription.updateMany({
                where: { companyId, status: 'ACTIVE' },
                data: { status: 'CANCELLED' },
            });
            const subscription = await tx.subscription.create({
                data: {
                    companyId,
                    planId: plan.id,
                    status: 'ACTIVE',
                    paymentMethod,
                    startDate: new Date(),
                    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
                },
            });
            const invoiceNumber = `INV-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
            await tx.payment.create({
                data: {
                    subscriptionId: subscription.id,
                    amount: plan.price,
                    status: 'SUCCESS',
                    method: paymentMethod,
                    invoiceNumber,
                    paidAt: new Date(),
                },
            });
            return tx.subscription.findUnique({
                where: { id: subscription.id },
                include: { plan: true, payments: true },
            });
        });
    }
};
exports.SubscriptionsService = SubscriptionsService;
exports.SubscriptionsService = SubscriptionsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], SubscriptionsService);
let SubscriptionsController = class SubscriptionsController {
    constructor(subscriptionsService) {
        this.subscriptionsService = subscriptionsService;
    }
    async getPlans() {
        return this.subscriptionsService.getPlans();
    }
    async getCurrent(user) {
        return this.subscriptionsService.getCurrentSubscription(user.companyId);
    }
    async subscribe(user, dto) {
        return this.subscriptionsService.simulatePaymentAndSubscribe(user.companyId, dto.planId, dto.paymentMethod || 'CREDIT_CARD');
    }
};
exports.SubscriptionsController = SubscriptionsController;
__decorate([
    (0, common_1.Get)('plans'),
    (0, permissions_decorator_1.RequirePermissions)('subscriptions:read'),
    (0, swagger_1.ApiOperation)({ summary: 'Get all available subscription plans' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], SubscriptionsController.prototype, "getPlans", null);
__decorate([
    (0, common_1.Get)('current'),
    (0, permissions_decorator_1.RequirePermissions)('subscriptions:read'),
    (0, swagger_1.ApiOperation)({ summary: 'Get active subscription for tenant' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], SubscriptionsController.prototype, "getCurrent", null);
__decorate([
    (0, common_1.Post)('subscribe'),
    (0, permissions_decorator_1.RequirePermissions)('subscriptions:update'),
    (0, swagger_1.ApiOperation)({ summary: 'Simulate payment and upgrade subscription plan' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], SubscriptionsController.prototype, "subscribe", null);
exports.SubscriptionsController = SubscriptionsController = __decorate([
    (0, swagger_1.ApiTags)('Subscriptions'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(permission_guard_1.PermissionGuard),
    (0, common_1.Controller)('subscriptions'),
    __metadata("design:paramtypes", [SubscriptionsService])
], SubscriptionsController);
const common_2 = require("@nestjs/common");
let SubscriptionsModule = class SubscriptionsModule {
};
exports.SubscriptionsModule = SubscriptionsModule;
exports.SubscriptionsModule = SubscriptionsModule = __decorate([
    (0, common_2.Module)({
        controllers: [SubscriptionsController],
        providers: [SubscriptionsService],
        exports: [SubscriptionsService],
    })
], SubscriptionsModule);
//# sourceMappingURL=subscriptions.module.js.map