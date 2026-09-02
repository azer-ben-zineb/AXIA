"use strict";
/**
 * AzerDataVolt — Shared Constants
 * Permission definitions, plan limits, and configuration constants.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.CACHE_TTL = exports.REDIS_KEYS = exports.RATE_LIMITS = exports.PAGINATION = exports.PLAN_LIMITS = exports.PERMISSIONS = void 0;
const enums_1 = require("../types/enums");
/**
 * Permission definitions per resource.
 * Format: 'resource:action'
 */
exports.PERMISSIONS = {
    // Users / Team
    'users:create': [enums_1.Role.SUPER_ADMIN, enums_1.Role.ADMIN],
    'users:read': [enums_1.Role.SUPER_ADMIN, enums_1.Role.ADMIN, enums_1.Role.MANAGER],
    'users:update': [enums_1.Role.SUPER_ADMIN, enums_1.Role.ADMIN],
    'users:delete': [enums_1.Role.SUPER_ADMIN, enums_1.Role.ADMIN],
    // Employee Requests
    'employee_requests:create': [enums_1.Role.ADMIN],
    'employee_requests:read': [enums_1.Role.SUPER_ADMIN, enums_1.Role.ADMIN],
    'employee_requests:manage': [enums_1.Role.SUPER_ADMIN],
    // Companies / Enterprise
    'companies:create': [enums_1.Role.SUPER_ADMIN],
    'companies:read': [enums_1.Role.SUPER_ADMIN, enums_1.Role.ADMIN],
    'companies:update': [enums_1.Role.SUPER_ADMIN, enums_1.Role.ADMIN],
    'companies:delete': [enums_1.Role.SUPER_ADMIN],
    // Subscription Requests
    'subscription_requests:read': [enums_1.Role.SUPER_ADMIN],
    'subscription_requests:manage': [enums_1.Role.SUPER_ADMIN],
    // Categories
    'categories:create': [enums_1.Role.SUPER_ADMIN, enums_1.Role.ADMIN, enums_1.Role.MANAGER],
    'categories:read': [enums_1.Role.SUPER_ADMIN, enums_1.Role.ADMIN, enums_1.Role.MANAGER],
    'categories:update': [enums_1.Role.SUPER_ADMIN, enums_1.Role.ADMIN, enums_1.Role.MANAGER],
    'categories:delete': [enums_1.Role.SUPER_ADMIN, enums_1.Role.ADMIN],
    // Dynamic Forms
    'forms:create': [enums_1.Role.SUPER_ADMIN, enums_1.Role.ADMIN, enums_1.Role.MANAGER],
    'forms:read': [enums_1.Role.SUPER_ADMIN, enums_1.Role.ADMIN, enums_1.Role.MANAGER],
    'forms:update': [enums_1.Role.SUPER_ADMIN, enums_1.Role.ADMIN, enums_1.Role.MANAGER],
    'forms:delete': [enums_1.Role.SUPER_ADMIN, enums_1.Role.ADMIN],
    // Records (Coffre-fort)
    'records:create': [enums_1.Role.SUPER_ADMIN, enums_1.Role.ADMIN, enums_1.Role.MANAGER, enums_1.Role.USER],
    'records:read': [enums_1.Role.SUPER_ADMIN, enums_1.Role.ADMIN, enums_1.Role.MANAGER, enums_1.Role.USER],
    'records:update': [enums_1.Role.SUPER_ADMIN, enums_1.Role.ADMIN, enums_1.Role.MANAGER, enums_1.Role.USER],
    'records:delete': [enums_1.Role.SUPER_ADMIN, enums_1.Role.ADMIN, enums_1.Role.MANAGER],
    // Attachments
    'attachments:create': [enums_1.Role.SUPER_ADMIN, enums_1.Role.ADMIN, enums_1.Role.MANAGER, enums_1.Role.USER],
    'attachments:read': [enums_1.Role.SUPER_ADMIN, enums_1.Role.ADMIN, enums_1.Role.MANAGER, enums_1.Role.USER],
    'attachments:delete': [enums_1.Role.SUPER_ADMIN, enums_1.Role.ADMIN, enums_1.Role.MANAGER],
    // History / Audit Logs
    'history:read': [enums_1.Role.SUPER_ADMIN, enums_1.Role.ADMIN],
    'audit:read': [enums_1.Role.SUPER_ADMIN, enums_1.Role.ADMIN],
    // Dashboard
    'dashboard:read': [enums_1.Role.SUPER_ADMIN, enums_1.Role.ADMIN, enums_1.Role.MANAGER, enums_1.Role.USER],
    // Subscriptions
    'subscriptions:read': [enums_1.Role.SUPER_ADMIN, enums_1.Role.ADMIN],
    'subscriptions:update': [enums_1.Role.SUPER_ADMIN],
    // Notifications
    'notifications:read': [enums_1.Role.SUPER_ADMIN, enums_1.Role.ADMIN, enums_1.Role.MANAGER, enums_1.Role.USER],
    // Global Admin Access
    'admin:access': [enums_1.Role.SUPER_ADMIN],
};
/**
 * Plan limits for each subscription tier.
 */
exports.PLAN_LIMITS = {
    [enums_1.PlanTier.FREE]: {
        maxUsers: 3,
        maxCategories: 5,
        maxForms: 5,
        maxRecords: 50,
        maxStorageMB: 100,
        maxAttachments: 20,
        features: ['basic_vault', 'search'],
    },
    [enums_1.PlanTier.PRO]: {
        maxUsers: 10,
        maxCategories: 25,
        maxForms: 25,
        maxRecords: 500,
        maxStorageMB: 1024,
        maxAttachments: 200,
        features: ['basic_vault', 'search', 'export', 'history'],
    },
    [enums_1.PlanTier.BUSINESS]: {
        maxUsers: 50,
        maxCategories: 100,
        maxForms: 100,
        maxRecords: 5000,
        maxStorageMB: 10240,
        maxAttachments: 1000,
        features: ['basic_vault', 'search', 'export', 'history', 'audit_logs', 'api_access', 'priority_support'],
    },
    [enums_1.PlanTier.ENTERPRISE]: {
        maxUsers: -1, // unlimited
        maxCategories: -1,
        maxForms: -1,
        maxRecords: -1,
        maxStorageMB: -1,
        maxAttachments: -1,
        features: ['basic_vault', 'search', 'export', 'history', 'audit_logs', 'api_access', 'priority_support', 'sso', 'custom_roles', 'dedicated_support'],
    },
};
/**
 * Pagination defaults
 */
exports.PAGINATION = {
    DEFAULT_PAGE: 1,
    DEFAULT_LIMIT: 10,
    MAX_LIMIT: 100,
    ALLOWED_LIMITS: [10, 50, 100],
};
/**
 * Rate limiting defaults
 */
exports.RATE_LIMITS = {
    GLOBAL: { limit: 100, ttl: 60 },
    AUTH_LOGIN: { limit: 5, ttl: 60 },
    AUTH_FORGOT_PASSWORD: { limit: 3, ttl: 60 },
    AUTH_ACTIVATE: { limit: 5, ttl: 60 },
};
/**
 * Redis key prefixes
 */
exports.REDIS_KEYS = {
    JWT_BLACKLIST: 'jwt:blacklist:',
    OTP: 'otp:',
    REFRESH_TOKEN: 'refresh:',
    DASHBOARD_CACHE: 'dashboard:',
    CATEGORIES_CACHE: 'categories:',
    RATE_LIMIT: 'rate:',
};
/**
 * Cache TTL in seconds
 */
exports.CACHE_TTL = {
    DASHBOARD: 60, // 1 minute
    CATEGORIES: 300, // 5 minutes
    FORMS_LIST: 300, // 5 minutes
    PLANS: 3600, // 1 hour
};
