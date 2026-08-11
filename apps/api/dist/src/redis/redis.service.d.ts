import { OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';
export declare class RedisService implements OnModuleDestroy {
    private readonly configService;
    private readonly logger;
    private readonly client;
    constructor(configService: ConfigService);
    getClient(): Redis;
    onModuleDestroy(): Promise<void>;
    get(key: string): Promise<string | null>;
    set(key: string, value: string, ttlSeconds?: number): Promise<void>;
    del(key: string): Promise<void>;
    exists(key: string): Promise<boolean>;
    getJson<T>(key: string): Promise<T | null>;
    setJson<T>(key: string, value: T, ttlSeconds?: number): Promise<void>;
    blacklistJwt(jti: string, ttlSeconds: number): Promise<void>;
    isJwtBlacklisted(jti: string): Promise<boolean>;
    setOtp(identifier: string, otp: string, ttlSeconds?: number): Promise<void>;
    getOtp(identifier: string): Promise<string | null>;
    deleteOtp(identifier: string): Promise<void>;
    getCache<T>(prefix: string, key: string): Promise<T | null>;
    setCache<T>(prefix: string, key: string, value: T, ttlSeconds: number): Promise<void>;
    invalidateCache(prefix: string, key?: string): Promise<void>;
}
