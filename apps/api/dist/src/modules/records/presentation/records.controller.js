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
exports.RecordsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const records_service_1 = require("../application/use-cases/records.service");
const current_user_decorator_1 = require("../../../common/decorators/current-user.decorator");
const permissions_decorator_1 = require("../../../common/decorators/permissions.decorator");
const permission_guard_1 = require("../../../common/guards/permission.guard");
const plan_limit_guard_1 = require("../../../common/guards/plan-limit.guard");
let RecordsController = class RecordsController {
    constructor(recordsService) {
        this.recordsService = recordsService;
    }
    async findAll(user, page = 1, limit = 20, search, categoryId, formId, folderId, tagIds) {
        const parsedTagIds = tagIds ? tagIds.split(',') : undefined;
        return this.recordsService.findAll({
            companyId: user.companyId,
            page: Number(page),
            limit: Number(limit),
            search,
            categoryId,
            formId,
            folderId,
            tagIds: parsedTagIds,
        });
    }
    async exportRecords(user, format = 'json') {
        return this.recordsService.exportRecords(user.companyId, format);
    }
    async importRecords(user, dto) {
        return this.recordsService.importRecords(user.companyId, user.id, dto.items || []);
    }
    async findOne(id, user) {
        return this.recordsService.findOne(id, user.companyId);
    }
    async create(dto, user) {
        return this.recordsService.create({
            ...dto,
            companyId: user.companyId,
            userId: user.id,
        });
    }
    async update(id, dto, user) {
        return this.recordsService.update(id, user.companyId, dto);
    }
    async remove(id, user) {
        return this.recordsService.remove(id, user.companyId);
    }
};
exports.RecordsController = RecordsController;
__decorate([
    (0, common_1.Get)(),
    (0, permissions_decorator_1.RequirePermissions)('records:read'),
    (0, swagger_1.ApiOperation)({ summary: 'Search and filter vault records for tenant' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)('page')),
    __param(2, (0, common_1.Query)('limit')),
    __param(3, (0, common_1.Query)('q')),
    __param(4, (0, common_1.Query)('categoryId')),
    __param(5, (0, common_1.Query)('formId')),
    __param(6, (0, common_1.Query)('folderId')),
    __param(7, (0, common_1.Query)('tagIds')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, Object, String, String, String, String, String]),
    __metadata("design:returntype", Promise)
], RecordsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('export'),
    (0, permissions_decorator_1.RequirePermissions)('records:read'),
    (0, swagger_1.ApiOperation)({ summary: 'Export vault records as JSON or CSV' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)('format')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], RecordsController.prototype, "exportRecords", null);
__decorate([
    (0, common_1.Post)('import'),
    (0, permissions_decorator_1.RequirePermissions)('records:create'),
    (0, swagger_1.ApiOperation)({ summary: 'Bulk import vault records' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], RecordsController.prototype, "importRecords", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, permissions_decorator_1.RequirePermissions)('records:read'),
    (0, swagger_1.ApiOperation)({ summary: 'Get record details by ID' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], RecordsController.prototype, "findOne", null);
__decorate([
    (0, common_1.Post)(),
    (0, permissions_decorator_1.RequirePermissions)('records:create'),
    (0, plan_limit_guard_1.CheckPlanLimit)('records'),
    (0, swagger_1.ApiOperation)({ summary: 'Create a new vault record entry' }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], RecordsController.prototype, "create", null);
__decorate([
    (0, common_1.Put)(':id'),
    (0, permissions_decorator_1.RequirePermissions)('records:update'),
    (0, swagger_1.ApiOperation)({ summary: 'Update vault record entry' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], RecordsController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, permissions_decorator_1.RequirePermissions)('records:delete'),
    (0, swagger_1.ApiOperation)({ summary: 'Delete vault record entry' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], RecordsController.prototype, "remove", null);
exports.RecordsController = RecordsController = __decorate([
    (0, swagger_1.ApiTags)('Records'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(permission_guard_1.PermissionGuard),
    (0, common_1.Controller)('records'),
    __metadata("design:paramtypes", [records_service_1.RecordsService])
], RecordsController);
//# sourceMappingURL=records.controller.js.map