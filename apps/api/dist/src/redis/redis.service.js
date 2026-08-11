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
var RedisService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.RedisService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const ioredis_1 = require("ioredis");
let RedisService = RedisService_1 = class RedisService {
    constructor(configService) {
        this.configService = configService;
        this.logger = new common_1.Logger(RedisService_1.name);
        this.client = new ioredis_1.default(this.configService.get('REDIS_URL', 'redis://localhost:6379'));
        this.client.on('connect', () => this.logger.log('Redis connected'));
        this.client.on('error', (err) => this.logger.error('Redis error', err));
    }
    getClient() {
        return this.client;
    }
    async onModuleDestroy() {
        await this.client.quit();
        this.logger.log('Redis disconnected');
    }
    async get(key) {
        return this.client.get(key);
    }
    async set(key, value, ttlSeconds) {
        if (ttlSeconds) {
            await this.client.set(key, value, 'EX', ttlSeconds);
        }
        else {
            await this.client.set(key, value);
        }
    }
    async del(key) {
        await this.client.del(key);
    }
    async exists(key) {
        const result = await this.client.exists(key);
        return result === 1;
    }
    async getJson(key) {
        const value = await this.get(key);
        if (!value)
            return null;
        try {
            return JSON.parse(value);
        }
        catch {
            return null;
        }
    }
    async setJson(key, value, ttlSeconds) {
        await this.set(key, JSON.stringify(value), ttlSeconds);
    }
    async blacklistJwt(jti, ttlSeconds) {
        await this.set(`jwt:blacklist:${jti}`, '1', ttlSeconds);
    }
    async isJwtBlacklisted(jti) {
        return this.exists(`jwt:blacklist:${jti}`);
    }
    async setOtp(identifier, otp, ttlSeconds = 600) {
        await this.set(`otp:${identifier}`, otp, ttlSeconds);
    }
    async getOtp(identifier) {
        return this.get(`otp:${identifier}`);
    }
    async deleteOtp(identifier) {
        await this.del(`otp:${identifier}`);
    }
    async getCache(prefix, key) {
        return this.getJson(`cache:${prefix}:${key}`);
    }
    async setCache(prefix, key, value, ttlSeconds) {
        await this.setJson(`cache:${prefix}:${key}`, value, ttlSeconds);
    }
    async invalidateCache(prefix, key) {
        if (key) {
            await this.del(`cache:${prefix}:${key}`);
        }
        else {
            const keys = await this.client.keys(`cache:${prefix}:*`);
            if (keys.length > 0) {
                await this.client.del(...keys);
            }
        }
    }
};
exports.RedisService = RedisService;
exports.RedisService = RedisService = RedisService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], RedisService);
//# sourceMappingURL=redis.service.js.map