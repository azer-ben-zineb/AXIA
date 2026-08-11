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
Object.defineProperty(exports, "__esModule", { value: true });
exports.PlanLimitGuard = exports.CheckPlanLimit = exports.PLAN_LIMIT_RESOURCE_KEY = void 0;
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const prisma_service_1 = require("../../prisma/prisma.service");
const shared_1 = require("@axiavault/shared");
exports.PLAN_LIMIT_RESOURCE_KEY = 'planLimitResource';
const CheckPlanLimit = (resource) => (0, common_1.SetMetadata)(exports.PLAN_LIMIT_RESOURCE_KEY, resource);
exports.CheckPlanLimit = CheckPlanLimit;
let PlanLimitGuard = class PlanLimitGuard {
    constructor(reflector, prisma) {
        this.reflector = reflector;
        this.prisma = prisma;
    }
    async canActivate(context) {
        const resource = this.reflector.getAllAndOverride(exports.PLAN_LIMIT_RESOURCE_KEY, [context.getHandler(), context.getClass()]);
        if (!resource)
            return true;
        const request = context.switchToHttp().getRequest();
        const user = request.user;
        if (!user || !user.companyId)
            return true;
        if (user.role === shared_1.Role.SUPER_ADMIN)
            return true;
        const activeSub = await this.prisma.subscription.findFirst({
            where: { companyId: user.companyId, status: 'ACTIVE' },
            include: { plan: true },
        });
        if (!activeSub || !activeSub.plan)
            return true;
        const limits = activeSub.plan.limits;
        if (resource === 'users' && limits?.maxUsers !== undefined && limits.maxUsers !== -1) {
            const currentUsersCount = await this.prisma.user.count({
                where: { companyId: user.companyId, deletedAt: null },
            });
            if (currentUsersCount >= limits.maxUsers) {
                throw new common_1.ForbiddenException(`Abonnement ${activeSub.plan.name} : Limite maximale de ${limits.maxUsers} utilisateurs atteinte. Veuillez mettre à niveau votre forfait.`);
            }
        }
        if (resource === 'forms' && limits?.maxForms !== undefined && limits.maxForms !== -1) {
            const currentFormsCount = await this.prisma.dynamicForm.count({
                where: { companyId: user.companyId },
            });
            if (currentFormsCount >= limits.maxForms) {
                throw new common_1.ForbiddenException(`Abonnement ${activeSub.plan.name} : Limite maximale de ${limits.maxForms} formulaires atteinte. Veuillez mettre à niveau votre forfait.`);
            }
        }
        if (resource === 'records' && limits?.maxRecords !== undefined && limits.maxRecords !== -1) {
            const currentRecordsCount = await this.prisma.recordEntry.count({
                where: { companyId: user.companyId },
            });
            if (currentRecordsCount >= limits.maxRecords) {
                throw new common_1.ForbiddenException(`Abonnement ${activeSub.plan.name} : Limite maximale de ${limits.maxRecords} enregistrements vault atteinte. Veuillez mettre à niveau votre forfait.`);
            }
        }
        return true;
    }
};
exports.PlanLimitGuard = PlanLimitGuard;
exports.PlanLimitGuard = PlanLimitGuard = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [core_1.Reflector,
        prisma_service_1.PrismaService])
], PlanLimitGuard);
//# sourceMappingURL=plan-limit.guard.js.map