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
exports.PrismaUserRepository = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../../prisma/prisma.service");
const user_entity_1 = require("../../../auth/domain/entities/user.entity");
const shared_1 = require("@axiavault/shared");
let PrismaUserRepository = class PrismaUserRepository {
    constructor(prisma) {
        this.prisma = prisma;
    }
    mapToDomain(user) {
        return new user_entity_1.UserEntity(user.id, user.name, user.email, user.password, user.role, user.status, user.companyId, user.phone, user.avatar, user.twoFactorEnabled, user.twoFactorSecret, user.createdAt, user.updatedAt);
    }
    async findAll(params) {
        const { companyId, page, limit, search } = params;
        const skip = (page - 1) * limit;
        const where = { deletedAt: null };
        if (companyId) {
            where.companyId = companyId;
        }
        if (search) {
            where.OR = [
                { name: { contains: search, mode: 'insensitive' } },
                { email: { contains: search, mode: 'insensitive' } },
            ];
        }
        const [users, total] = await Promise.all([
            this.prisma.user.findMany({
                where,
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
            }),
            this.prisma.user.count({ where }),
        ]);
        return {
            users: users.map((u) => this.mapToDomain(u)),
            total,
        };
    }
    async findById(id, companyId) {
        const where = { id, deletedAt: null };
        if (companyId) {
            where.companyId = companyId;
        }
        const user = await this.prisma.user.findFirst({ where });
        return user ? this.mapToDomain(user) : null;
    }
    async create(data) {
        const user = await this.prisma.user.create({
            data: {
                name: data.name,
                email: data.email.toLowerCase(),
                password: data.password,
                role: data.role || shared_1.Role.USER,
                companyId: data.companyId,
                phone: data.phone,
            },
        });
        return this.mapToDomain(user);
    }
    async update(id, data) {
        const updateData = {};
        if (data.name)
            updateData.name = data.name;
        if (data.email)
            updateData.email = data.email.toLowerCase();
        if (data.role)
            updateData.role = data.role;
        if (data.status)
            updateData.status = data.status;
        if (data.phone !== undefined)
            updateData.phone = data.phone;
        if (data.avatar !== undefined)
            updateData.avatar = data.avatar;
        const user = await this.prisma.user.update({
            where: { id },
            data: updateData,
        });
        return this.mapToDomain(user);
    }
    async softDelete(id) {
        await this.prisma.user.update({
            where: { id },
            data: { status: shared_1.Status.DELETED, deletedAt: new Date() },
        });
    }
    async hardDelete(id) {
        await this.prisma.user.delete({ where: { id } });
    }
    async countByCompany(companyId) {
        return this.prisma.user.count({
            where: { companyId, deletedAt: null },
        });
    }
};
exports.PrismaUserRepository = PrismaUserRepository;
exports.PrismaUserRepository = PrismaUserRepository = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], PrismaUserRepository);
//# sourceMappingURL=prisma-user.repository.js.map