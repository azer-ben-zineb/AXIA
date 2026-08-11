"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserEntity = void 0;
const shared_1 = require("@axiavault/shared");
class UserEntity {
    constructor(id, name, email, password, role, status, companyId, phone, avatar, twoFactorEnabled = false, twoFactorSecret, createdAt, updatedAt) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.password = password;
        this.role = role;
        this.status = status;
        this.companyId = companyId;
        this.phone = phone;
        this.avatar = avatar;
        this.twoFactorEnabled = twoFactorEnabled;
        this.twoFactorSecret = twoFactorSecret;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }
    isSuperAdmin() {
        return this.role === shared_1.Role.SUPER_ADMIN;
    }
    isAdmin() {
        return this.role === shared_1.Role.ADMIN || this.isSuperAdmin();
    }
    isActive() {
        return this.status === shared_1.Status.ACTIVE;
    }
    toJSON() {
        const { password, twoFactorSecret, ...safeUser } = this;
        return safeUser;
    }
}
exports.UserEntity = UserEntity;
//# sourceMappingURL=user.entity.js.map