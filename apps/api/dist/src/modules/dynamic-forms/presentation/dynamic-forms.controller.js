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
exports.DynamicFormsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const dynamic_forms_service_1 = require("../application/use-cases/dynamic-forms.service");
const current_user_decorator_1 = require("../../../common/decorators/current-user.decorator");
const permissions_decorator_1 = require("../../../common/decorators/permissions.decorator");
const permission_guard_1 = require("../../../common/guards/permission.guard");
const plan_limit_guard_1 = require("../../../common/guards/plan-limit.guard");
let DynamicFormsController = class DynamicFormsController {
    constructor(dynamicFormsService) {
        this.dynamicFormsService = dynamicFormsService;
    }
    async findAll(user, categoryId) {
        return this.dynamicFormsService.findAll(user.companyId, categoryId);
    }
    async findOne(id, user) {
        return this.dynamicFormsService.findOne(id, user.companyId);
    }
    async create(dto, user) {
        return this.dynamicFormsService.create({
            ...dto,
            companyId: user.companyId,
        });
    }
    async update(id, dto, user) {
        return this.dynamicFormsService.update(id, user.companyId, dto);
    }
    async remove(id, user) {
        return this.dynamicFormsService.remove(id, user.companyId);
    }
};
exports.DynamicFormsController = DynamicFormsController;
__decorate([
    (0, common_1.Get)(),
    (0, permissions_decorator_1.RequirePermissions)('forms:read'),
    (0, swagger_1.ApiOperation)({ summary: 'List all dynamic forms for tenant' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)('categoryId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], DynamicFormsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, permissions_decorator_1.RequirePermissions)('forms:read'),
    (0, swagger_1.ApiOperation)({ summary: 'Get dynamic form structure by ID' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], DynamicFormsController.prototype, "findOne", null);
__decorate([
    (0, common_1.Post)(),
    (0, permissions_decorator_1.RequirePermissions)('forms:create'),
    (0, plan_limit_guard_1.CheckPlanLimit)('forms'),
    (0, swagger_1.ApiOperation)({ summary: 'Create a new dynamic form with fields' }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], DynamicFormsController.prototype, "create", null);
__decorate([
    (0, common_1.Put)(':id'),
    (0, permissions_decorator_1.RequirePermissions)('forms:update'),
    (0, swagger_1.ApiOperation)({ summary: 'Update dynamic form definition' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], DynamicFormsController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, permissions_decorator_1.RequirePermissions)('forms:delete'),
    (0, swagger_1.ApiOperation)({ summary: 'Delete dynamic form' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], DynamicFormsController.prototype, "remove", null);
exports.DynamicFormsController = DynamicFormsController = __decorate([
    (0, swagger_1.ApiTags)('Dynamic Forms'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(permission_guard_1.PermissionGuard),
    (0, common_1.Controller)('forms'),
    __metadata("design:paramtypes", [dynamic_forms_service_1.DynamicFormsService])
], DynamicFormsController);
//# sourceMappingURL=dynamic-forms.controller.js.map