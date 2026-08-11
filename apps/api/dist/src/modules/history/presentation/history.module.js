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
exports.HistoryModule = exports.HistoryController = exports.HistoryService = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const prisma_service_1 = require("../../../prisma/prisma.service");
const current_user_decorator_1 = require("../../../common/decorators/current-user.decorator");
const permissions_decorator_1 = require("../../../common/decorators/permissions.decorator");
const permission_guard_1 = require("../../../common/guards/permission.guard");
let HistoryService = class HistoryService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getAuditLogs(params) {
        const { companyId, page, limit, entity, action, type } = params;
        const skip = (page - 1) * limit;
        const where = {};
        if (companyId) {
            where.companyId = companyId;
        }
        if (entity) {
            where.entity = entity;
        }
        if (action) {
            where.action = action;
        }
        if (type === 'security') {
            where.action = { in: ['LOGIN', 'LOGOUT', 'PASSWORD_RESET', 'UNAUTHORIZED_ACCESS', 'TOKEN_REVOKED'] };
        }
        else if (type === 'business') {
            where.action = { in: ['CREATE', 'UPDATE', 'DELETE', 'EXPORT', 'IMPORT'] };
        }
        const [logs, total] = await Promise.all([
            this.prisma.auditLog.findMany({
                where,
                skip,
                take: limit,
                include: {
                    user: { select: { id: true, name: true, email: true } },
                    company: { select: { id: true, name: true } },
                },
                orderBy: { timestamp: 'desc' },
            }),
            this.prisma.auditLog.count({ where }),
        ]);
        return {
            logs,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }
};
exports.HistoryService = HistoryService;
exports.HistoryService = HistoryService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], HistoryService);
let HistoryController = class HistoryController {
    constructor(historyService) {
        this.historyService = historyService;
    }
    async getLogs(user, page = 1, limit = 20, entity, action, type) {
        return this.historyService.getAuditLogs({
            companyId: user.role === 'SUPER_ADMIN' ? null : user.companyId,
            page: Number(page),
            limit: Number(limit),
            entity,
            action,
            type,
        });
    }
};
exports.HistoryController = HistoryController;
__decorate([
    (0, common_1.Get)(),
    (0, permissions_decorator_1.RequirePermissions)('audit:read'),
    (0, swagger_1.ApiOperation)({ summary: 'Get paginated audit logs for company or global (Super Admin)' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)('page')),
    __param(2, (0, common_1.Query)('limit')),
    __param(3, (0, common_1.Query)('entity')),
    __param(4, (0, common_1.Query)('action')),
    __param(5, (0, common_1.Query)('type')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, Object, String, String, String]),
    __metadata("design:returntype", Promise)
], HistoryController.prototype, "getLogs", null);
exports.HistoryController = HistoryController = __decorate([
    (0, swagger_1.ApiTags)('Audit & History'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(permission_guard_1.PermissionGuard),
    (0, common_1.Controller)('history'),
    __metadata("design:paramtypes", [HistoryService])
], HistoryController);
const common_2 = require("@nestjs/common");
let HistoryModule = class HistoryModule {
};
exports.HistoryModule = HistoryModule;
exports.HistoryModule = HistoryModule = __decorate([
    (0, common_2.Module)({
        controllers: [HistoryController],
        providers: [HistoryService],
        exports: [HistoryService],
    })
], HistoryModule);
//# sourceMappingURL=history.module.js.map