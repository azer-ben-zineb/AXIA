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
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const argon2 = require("argon2");
const user_repository_interface_1 = require("../../domain/repositories/user.repository.interface");
const shared_1 = require("@axiavault/shared");
let UsersService = class UsersService {
    constructor(userRepository) {
        this.userRepository = userRepository;
    }
    async findAll(params) {
        const { users, total } = await this.userRepository.findAll(params);
        return {
            users: users.map((u) => u.toJSON()),
            meta: {
                total,
                page: params.page,
                limit: params.limit,
                totalPages: Math.ceil(total / params.limit),
            },
        };
    }
    async findOne(id, companyId) {
        const user = await this.userRepository.findById(id, companyId);
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        return user.toJSON();
    }
    async create(dto) {
        const passwordHash = await argon2.hash(dto.password, {
            type: argon2.argon2id,
            memoryCost: 65536,
            timeCost: 3,
            parallelism: 4,
        });
        const user = await this.userRepository.create({
            name: dto.name,
            email: dto.email,
            password: passwordHash,
            role: dto.role,
            companyId: dto.companyId,
            phone: dto.phone,
        });
        return user.toJSON();
    }
    async update(id, dto, companyId) {
        await this.findOne(id, companyId);
        const user = await this.userRepository.update(id, {
            name: dto.name,
            email: dto.email,
            role: dto.role,
            status: dto.status,
            phone: dto.phone,
        });
        return user.toJSON();
    }
    async remove(id, currentUser) {
        const user = await this.userRepository.findById(id);
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        if (currentUser.role === shared_1.Role.SUPER_ADMIN) {
            await this.userRepository.hardDelete(id);
        }
        else {
            if (user.companyId !== currentUser.companyId) {
                throw new common_1.ForbiddenException('Cannot delete user from another company');
            }
            await this.userRepository.softDelete(id);
        }
        return { message: 'User deleted successfully' };
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(user_repository_interface_1.IUSER_REPOSITORY)),
    __metadata("design:paramtypes", [Object])
], UsersService);
//# sourceMappingURL=users.service.js.map