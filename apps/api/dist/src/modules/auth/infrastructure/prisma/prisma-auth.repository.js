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
exports.PrismaAuthRepository = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../../prisma/prisma.service");
const user_entity_1 = require("../../domain/entities/user.entity");
const shared_1 = require("@axiavault/shared");
let PrismaAuthRepository = class PrismaAuthRepository {
    constructor(prisma) {
        this.prisma = prisma;
    }
    mapToDomain(user) {
        return new user_entity_1.UserEntity(user.id, user.name, user.email, user.password, user.role, user.status, user.companyId, user.phone, user.avatar, user.twoFactorEnabled, user.twoFactorSecret, user.createdAt, user.updatedAt);
    }
    async findByEmail(email) {
        const user = await this.prisma.user.findFirst({
            where: { email: email.toLowerCase(), deletedAt: null },
        });
        return user ? this.mapToDomain(user) : null;
    }
    async findById(id) {
        const user = await this.prisma.user.findFirst({
            where: { id, deletedAt: null },
        });
        return user ? this.mapToDomain(user) : null;
    }
    async createUser(userData) {
        const user = await this.prisma.user.create({
            data: {
                name: userData.name,
                email: userData.email.toLowerCase(),
                password: userData.password,
                role: userData.role || shared_1.Role.USER,
                companyId: userData.companyId || null,
                phone: userData.phone,
            },
        });
        return this.mapToDomain(user);
    }
    async createCompanyWithAdmin(data) {
        return this.prisma.$transaction(async (tx) => {
            const company = await tx.company.create({
                data: {
                    name: data.companyName,
                    status: shared_1.Status.ACTIVE,
                },
            });
            const freePlan = await tx.subscriptionPlan.findUnique({
                where: { tier: 'FREE' },
            });
            if (freePlan) {
                await tx.subscription.create({
                    data: {
                        companyId: company.id,
                        planId: freePlan.id,
                        status: 'ACTIVE',
                    },
                });
            }
            const user = await tx.user.create({
                data: {
                    name: data.userName,
                    email: data.email.toLowerCase(),
                    password: data.passwordHash,
                    role: shared_1.Role.ADMIN,
                    status: shared_1.Status.ACTIVE,
                    companyId: company.id,
                    phone: data.phone,
                },
            });
            return {
                user: this.mapToDomain(user),
                companyId: company.id,
            };
        });
    }
    async saveRefreshToken(userId, token, expiresAt) {
        await this.prisma.refreshToken.create({
            data: {
                token,
                userId,
                expiresAt,
            },
        });
    }
    async findRefreshToken(token) {
        const rt = await this.prisma.refreshToken.findUnique({
            where: { token },
        });
        if (!rt)
            return null;
        return {
            userId: rt.userId,
            revoked: rt.revoked,
            expiresAt: rt.expiresAt,
        };
    }
    async revokeRefreshToken(token) {
        await this.prisma.refreshToken.updateMany({
            where: { token },
            data: { revoked: true },
        });
    }
    async updateUserPassword(userId, passwordHash) {
        await this.prisma.user.update({
            where: { id: userId },
            data: { password: passwordHash },
        });
    }
};
exports.PrismaAuthRepository = PrismaAuthRepository;
exports.PrismaAuthRepository = PrismaAuthRepository = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], PrismaAuthRepository);
//# sourceMappingURL=prisma-auth.repository.js.map