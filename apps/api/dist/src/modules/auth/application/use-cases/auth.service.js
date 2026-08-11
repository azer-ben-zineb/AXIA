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
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const config_1 = require("@nestjs/config");
const argon2 = require("argon2");
const uuid_1 = require("uuid");
const auth_repository_interface_1 = require("../../domain/repositories/auth.repository.interface");
const redis_service_1 = require("../../../../redis/redis.service");
let AuthService = class AuthService {
    constructor(authRepository, jwtService, redisService, configService) {
        this.authRepository = authRepository;
        this.jwtService = jwtService;
        this.redisService = redisService;
        this.configService = configService;
    }
    async hashPassword(password) {
        return argon2.hash(password, {
            type: argon2.argon2id,
            memoryCost: 65536,
            timeCost: 3,
            parallelism: 4,
        });
    }
    async verifyPassword(hash, plain) {
        try {
            return await argon2.verify(hash, plain);
        }
        catch {
            return false;
        }
    }
    async generateTokens(user) {
        const payload = {
            sub: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            companyId: user.companyId,
            jti: (0, uuid_1.v4)(),
        };
        const accessToken = this.jwtService.sign(payload, {
            secret: this.configService.get('JWT_ACCESS_SECRET', 'default-access-secret-32-chars-long'),
            expiresIn: 900,
        });
        const refreshToken = this.jwtService.sign({ sub: user.id, jti: (0, uuid_1.v4)() }, {
            secret: this.configService.get('JWT_REFRESH_SECRET', 'default-refresh-secret-32-chars-long'),
            expiresIn: 604800,
        });
        const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
        await this.authRepository.saveRefreshToken(user.id, refreshToken, expiresAt);
        return {
            accessToken,
            refreshToken,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                companyId: user.companyId,
            },
        };
    }
    async login(dto) {
        const user = await this.authRepository.findByEmail(dto.email);
        if (!user) {
            throw new common_1.UnauthorizedException('Invalid email or password');
        }
        if (!user.isActive()) {
            throw new common_1.UnauthorizedException('Account is inactive or suspended');
        }
        const isValidPassword = await this.verifyPassword(user.password, dto.password);
        if (!isValidPassword) {
            throw new common_1.UnauthorizedException('Invalid email or password');
        }
        return this.generateTokens(user);
    }
    async register(dto) {
        if (dto.password !== dto.confirmPassword) {
            throw new common_1.BadRequestException('Passwords do not match');
        }
        const existingUser = await this.authRepository.findByEmail(dto.email);
        if (existingUser) {
            throw new common_1.BadRequestException('Email already registered');
        }
        const passwordHash = await this.hashPassword(dto.password);
        const { user } = await this.authRepository.createCompanyWithAdmin({
            companyName: dto.companyName,
            userName: dto.name,
            email: dto.email,
            passwordHash,
            phone: dto.phone,
        });
        return this.generateTokens(user);
    }
    async refreshToken(refreshToken) {
        try {
            const payload = this.jwtService.verify(refreshToken, {
                secret: this.configService.get('JWT_REFRESH_SECRET', 'default-refresh-secret-32-chars-long'),
            });
            const storedToken = await this.authRepository.findRefreshToken(refreshToken);
            if (!storedToken || storedToken.revoked || storedToken.expiresAt < new Date()) {
                throw new common_1.UnauthorizedException('Invalid or expired refresh token');
            }
            const user = await this.authRepository.findById(payload.sub);
            if (!user || !user.isActive()) {
                throw new common_1.UnauthorizedException('User not found or inactive');
            }
            await this.authRepository.revokeRefreshToken(refreshToken);
            const newTokens = await this.generateTokens(user);
            return {
                accessToken: newTokens.accessToken,
                refreshToken: newTokens.refreshToken,
            };
        }
        catch {
            throw new common_1.UnauthorizedException('Invalid refresh token');
        }
    }
    async logout(userId, accessToken, refreshToken) {
        if (refreshToken) {
            await this.authRepository.revokeRefreshToken(refreshToken);
        }
        if (accessToken) {
            try {
                const decoded = this.jwtService.decode(accessToken);
                if (decoded && decoded.jti && decoded.exp) {
                    const ttl = Math.max(0, decoded.exp - Math.floor(Date.now() / 1000));
                    if (ttl > 0) {
                        await this.redisService.blacklistJwt(decoded.jti, ttl);
                    }
                }
            }
            catch {
            }
        }
    }
    async forgotPassword(dto) {
        const user = await this.authRepository.findByEmail(dto.email);
        const genericResponse = {
            message: 'If an account exists with that email, a password reset token has been generated.',
        };
        if (!user)
            return genericResponse;
        const otp = (0, uuid_1.v4)();
        await this.redisService.setOtp(user.email, otp, 900);
        console.log(`[MOCK EMAIL] Password reset for ${user.email}: Token = ${otp}`);
        return genericResponse;
    }
    async resetPassword(dto) {
        if (dto.password !== dto.confirmPassword) {
            throw new common_1.BadRequestException('Passwords do not match');
        }
        const passwordHash = await this.hashPassword(dto.password);
        const redis = this.redisService.getClient();
        const keys = await redis.keys('otp:*');
        let matchedEmail = null;
        for (const key of keys) {
            const val = await redis.get(key);
            if (val === dto.token) {
                matchedEmail = key.replace('otp:', '');
                break;
            }
        }
        if (!matchedEmail) {
            throw new common_1.BadRequestException('Invalid or expired reset token');
        }
        const user = await this.authRepository.findByEmail(matchedEmail);
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        await this.authRepository.updateUserPassword(user.id, passwordHash);
        await this.redisService.deleteOtp(matchedEmail);
        return { message: 'Password reset successfully' };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(auth_repository_interface_1.IAUTH_REPOSITORY)),
    __metadata("design:paramtypes", [Object, jwt_1.JwtService,
        redis_service_1.RedisService,
        config_1.ConfigService])
], AuthService);
//# sourceMappingURL=auth.service.js.map