import { Injectable, OnModuleDestroy, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

@Injectable()
export class RedisService implements OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);
  private readonly client: Redis;

  constructor(private readonly configService: ConfigService) {
    this.client = new Redis(this.configService.get<string>('REDIS_URL', 'redis://localhost:6379'));
    this.client.on('connect', () => this.logger.log('Redis connected'));
    this.client.on('error', (err) => this.logger.error('Redis error', err));
  }

  getClient(): Redis {
    return this.client;
  }

  async onModuleDestroy(): Promise<void> {
    await this.client.quit();
    this.logger.log('Redis disconnected');
  }

  // ─── Key-Value Operations ──────────────────────────────────

  async get(key: string): Promise<string | null> {
    return this.client.get(key);
  }

  async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
    if (ttlSeconds) {
      await this.client.set(key, value, 'EX', ttlSeconds);
    } else {
      await this.client.set(key, value);
    }
  }

  async del(key: string): Promise<void> {
    await this.client.del(key);
  }

  async exists(key: string): Promise<boolean> {
    const result = await this.client.exists(key);
    return result === 1;
  }

  // ─── JSON Operations ──────────────────────────────────────

  async getJson<T>(key: string): Promise<T | null> {
    const value = await this.get(key);
    if (!value) return null;
    try {
      return JSON.parse(value) as T;
    } catch {
      return null;
    }
  }

  async setJson<T>(key: string, value: T, ttlSeconds?: number): Promise<void> {
    await this.set(key, JSON.stringify(value), ttlSeconds);
  }

  // ─── JWT Blacklist ──────────────────────────────────────────

  async blacklistJwt(jti: string, ttlSeconds: number): Promise<void> {
    await this.set(`jwt:blacklist:${jti}`, '1', ttlSeconds);
  }

  async isJwtBlacklisted(jti: string): Promise<boolean> {
    return this.exists(`jwt:blacklist:${jti}`);
  }

  // ─── OTP Operations ────────────────────────────────────────

  async setOtp(identifier: string, otp: string, ttlSeconds: number = 600): Promise<void> {
    await this.set(`otp:${identifier}`, otp, ttlSeconds);
  }

  async getOtp(identifier: string): Promise<string | null> {
    return this.get(`otp:${identifier}`);
  }

  async deleteOtp(identifier: string): Promise<void> {
    await this.del(`otp:${identifier}`);
  }

  // ─── Cache Operations ──────────────────────────────────────

  async getCache<T>(prefix: string, key: string): Promise<T | null> {
    return this.getJson<T>(`cache:${prefix}:${key}`);
  }

  async setCache<T>(prefix: string, key: string, value: T, ttlSeconds: number): Promise<void> {
    await this.setJson(`cache:${prefix}:${key}`, value, ttlSeconds);
  }

  async invalidateCache(prefix: string, key?: string): Promise<void> {
    if (key) {
      await this.del(`cache:${prefix}:${key}`);
    } else {
      // Invalidate all keys with this prefix
      const keys = await this.client.keys(`cache:${prefix}:*`);
      if (keys.length > 0) {
        await this.client.del(...keys);
      }
    }
  }
}
