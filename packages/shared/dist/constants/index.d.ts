/**
 * AXIAVault — Shared Constants
 * Permission definitions, plan limits, and configuration constants.
 */
import { Role, PlanTier } from '../types/enums';
/**
 * Permission definitions per resource.
 * Format: 'resource:action'
 */
export declare const PERMISSIONS: {
    readonly 'users:create': readonly [Role.SUPER_ADMIN, Role.ADMIN];
    readonly 'users:read': readonly [Role.SUPER_ADMIN, Role.ADMIN, Role.MANAGER, Role.USER];
    readonly 'users:update': readonly [Role.SUPER_ADMIN, Role.ADMIN, Role.MANAGER];
    readonly 'users:delete': readonly [Role.SUPER_ADMIN, Role.ADMIN];
    readonly 'companies:create': readonly [Role.SUPER_ADMIN];
    readonly 'companies:read': readonly [Role.SUPER_ADMIN, Role.ADMIN, Role.MANAGER, Role.USER];
    readonly 'companies:update': readonly [Role.SUPER_ADMIN, Role.ADMIN];
    readonly 'companies:delete': readonly [Role.SUPER_ADMIN];
    readonly 'categories:create': readonly [Role.SUPER_ADMIN, Role.ADMIN, Role.MANAGER];
    readonly 'categories:read': readonly [Role.SUPER_ADMIN, Role.ADMIN, Role.MANAGER, Role.USER];
    readonly 'categories:update': readonly [Role.SUPER_ADMIN, Role.ADMIN, Role.MANAGER];
    readonly 'categories:delete': readonly [Role.SUPER_ADMIN, Role.ADMIN];
    readonly 'forms:create': readonly [Role.SUPER_ADMIN, Role.ADMIN];
    readonly 'forms:read': readonly [Role.SUPER_ADMIN, Role.ADMIN, Role.MANAGER, Role.USER];
    readonly 'forms:update': readonly [Role.SUPER_ADMIN, Role.ADMIN];
    readonly 'forms:delete': readonly [Role.SUPER_ADMIN, Role.ADMIN];
    readonly 'records:create': readonly [Role.SUPER_ADMIN, Role.ADMIN, Role.MANAGER, Role.USER];
    readonly 'records:read': readonly [Role.SUPER_ADMIN, Role.ADMIN, Role.MANAGER, Role.USER];
    readonly 'records:update': readonly [Role.SUPER_ADMIN, Role.ADMIN, Role.MANAGER, Role.USER];
    readonly 'records:delete': readonly [Role.SUPER_ADMIN, Role.ADMIN, Role.MANAGER];
    readonly 'tags:create': readonly [Role.SUPER_ADMIN, Role.ADMIN, Role.MANAGER];
    readonly 'tags:read': readonly [Role.SUPER_ADMIN, Role.ADMIN, Role.MANAGER, Role.USER];
    readonly 'tags:update': readonly [Role.SUPER_ADMIN, Role.ADMIN, Role.MANAGER];
    readonly 'tags:delete': readonly [Role.SUPER_ADMIN, Role.ADMIN];
    readonly 'folders:create': readonly [Role.SUPER_ADMIN, Role.ADMIN, Role.MANAGER, Role.USER];
    readonly 'folders:read': readonly [Role.SUPER_ADMIN, Role.ADMIN, Role.MANAGER, Role.USER];
    readonly 'folders:update': readonly [Role.SUPER_ADMIN, Role.ADMIN, Role.MANAGER, Role.USER];
    readonly 'folders:delete': readonly [Role.SUPER_ADMIN, Role.ADMIN, Role.MANAGER];
    readonly 'attachments:create': readonly [Role.SUPER_ADMIN, Role.ADMIN, Role.MANAGER, Role.USER];
    readonly 'attachments:read': readonly [Role.SUPER_ADMIN, Role.ADMIN, Role.MANAGER, Role.USER];
    readonly 'attachments:delete': readonly [Role.SUPER_ADMIN, Role.ADMIN, Role.MANAGER];
    readonly 'history:read': readonly [Role.SUPER_ADMIN, Role.ADMIN];
    readonly 'audit:read': readonly [Role.SUPER_ADMIN, Role.ADMIN];
    readonly 'dashboard:read': readonly [Role.SUPER_ADMIN, Role.ADMIN, Role.MANAGER, Role.USER];
    readonly 'subscriptions:read': readonly [Role.SUPER_ADMIN, Role.ADMIN];
    readonly 'subscriptions:update': readonly [Role.SUPER_ADMIN, Role.ADMIN];
    readonly 'notifications:read': readonly [Role.SUPER_ADMIN, Role.ADMIN, Role.MANAGER, Role.USER];
    readonly 'admin:access': readonly [Role.SUPER_ADMIN];
};
export type Permission = keyof typeof PERMISSIONS;
/**
 * Plan limits for each subscription tier.
 */
export declare const PLAN_LIMITS: Record<PlanTier, PlanLimits>;
export interface PlanLimits {
    maxUsers: number;
    maxCategories: number;
    maxForms: number;
    maxRecords: number;
    maxStorageMB: number;
    maxAttachments: number;
    features: string[];
}
/**
 * Pagination defaults
 */
export declare const PAGINATION: {
    readonly DEFAULT_PAGE: 1;
    readonly DEFAULT_LIMIT: 20;
    readonly MAX_LIMIT: 100;
};
/**
 * Rate limiting defaults
 */
export declare const RATE_LIMITS: {
    readonly GLOBAL: {
        readonly limit: 100;
        readonly ttl: 60;
    };
    readonly AUTH_LOGIN: {
        readonly limit: 5;
        readonly ttl: 60;
    };
    readonly AUTH_REGISTER: {
        readonly limit: 3;
        readonly ttl: 60;
    };
    readonly AUTH_FORGOT_PASSWORD: {
        readonly limit: 3;
        readonly ttl: 60;
    };
};
/**
 * Redis key prefixes
 */
export declare const REDIS_KEYS: {
    readonly JWT_BLACKLIST: "jwt:blacklist:";
    readonly OTP: "otp:";
    readonly REFRESH_TOKEN: "refresh:";
    readonly DASHBOARD_CACHE: "dashboard:";
    readonly CATEGORIES_CACHE: "categories:";
    readonly RATE_LIMIT: "rate:";
};
/**
 * Cache TTL in seconds
 */
export declare const CACHE_TTL: {
    readonly DASHBOARD: 60;
    readonly CATEGORIES: 300;
    readonly FORMS_LIST: 300;
    readonly PLANS: 3600;
};
