"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TenantInterceptor = void 0;
const common_1 = require("@nestjs/common");
const shared_1 = require("@axiavault/shared");
let TenantInterceptor = class TenantInterceptor {
    intercept(context, next) {
        const request = context.switchToHttp().getRequest();
        const user = request.user;
        if (user) {
            request.companyId = user.companyId;
            const headerCompanyId = request.headers['x-company-id'];
            if (headerCompanyId && user.role !== shared_1.Role.SUPER_ADMIN) {
                if (headerCompanyId !== user.companyId) {
                    throw new common_1.ForbiddenException('Tenant mismatch: Cannot access data outside your company scope');
                }
            }
            if (user.role === shared_1.Role.SUPER_ADMIN && headerCompanyId) {
                request.companyId = headerCompanyId;
            }
        }
        return next.handle();
    }
};
exports.TenantInterceptor = TenantInterceptor;
exports.TenantInterceptor = TenantInterceptor = __decorate([
    (0, common_1.Injectable)()
], TenantInterceptor);
//# sourceMappingURL=tenant.interceptor.js.map