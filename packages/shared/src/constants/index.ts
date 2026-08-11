/**
 * AXIAVault — Shared Constants
 * Permission definitions, plan limits, and configuration constants.
 */

import { Role, PlanTier } from '../types/enums';

/**
 * Permission definitions per resource.
 * Format: 'resource:action'
 */
export const PERMISSIONS = {
  // Users
  'users:create': [Role.SUPER_ADMIN, Role.ADMIN],
  'users:read': [Role.SUPER_ADMIN, Role.ADMIN, Role.MANAGER, Role.USER],
  'users:update': [Role.SUPER_ADMIN, Role.ADMIN, Role.MANAGER],
  'users:delete': [Role.SUPER_ADMIN, Role.ADMIN],

  // Companies
  'companies:create': [Role.SUPER_ADMIN],
  'companies:read': [Role.SUPER_ADMIN, Role.ADMIN, Role.MANAGER, Role.USER],
  'companies:update': [Role.SUPER_ADMIN, Role.ADMIN],
  'companies:delete': [Role.SUPER_ADMIN],

  // Categories
  'categories:create': [Role.SUPER_ADMIN, Role.ADMIN, Role.MANAGER],
  'categories:read': [Role.SUPER_ADMIN, Role.ADMIN, Role.MANAGER, Role.USER],
  'categories:update': [Role.SUPER_ADMIN, Role.ADMIN, Role.MANAGER],
  'categories:delete': [Role.SUPER_ADMIN, Role.ADMIN],

  // Dynamic Forms
  'forms:create': [Role.SUPER_ADMIN, Role.ADMIN],
  'forms:read': [Role.SUPER_ADMIN, Role.ADMIN, Role.MANAGER, Role.USER],
  'forms:update': [Role.SUPER_ADMIN, Role.ADMIN],
  'forms:delete': [Role.SUPER_ADMIN, Role.ADMIN],

  // Records
  'records:create': [Role.SUPER_ADMIN, Role.ADMIN, Role.MANAGER, Role.USER],
  'records:read': [Role.SUPER_ADMIN, Role.ADMIN, Role.MANAGER, Role.USER],
  'records:update': [Role.SUPER_ADMIN, Role.ADMIN, Role.MANAGER, Role.USER],
  'records:delete': [Role.SUPER_ADMIN, Role.ADMIN, Role.MANAGER],

  // Tags
  'tags:create': [Role.SUPER_ADMIN, Role.ADMIN, Role.MANAGER],
  'tags:read': [Role.SUPER_ADMIN, Role.ADMIN, Role.MANAGER, Role.USER],
  'tags:update': [Role.SUPER_ADMIN, Role.ADMIN, Role.MANAGER],
  'tags:delete': [Role.SUPER_ADMIN, Role.ADMIN],

  // Folders
  'folders:create': [Role.SUPER_ADMIN, Role.ADMIN, Role.MANAGER, Role.USER],
  'folders:read': [Role.SUPER_ADMIN, Role.ADMIN, Role.MANAGER, Role.USER],
  'folders:update': [Role.SUPER_ADMIN, Role.ADMIN, Role.MANAGER, Role.USER],
  'folders:delete': [Role.SUPER_ADMIN, Role.ADMIN, Role.MANAGER],

  // Attachments
  'attachments:create': [Role.SUPER_ADMIN, Role.ADMIN, Role.MANAGER, Role.USER],
  'attachments:read': [Role.SUPER_ADMIN, Role.ADMIN, Role.MANAGER, Role.USER],
  'attachments:delete': [Role.SUPER_ADMIN, Role.ADMIN, Role.MANAGER],

  // History / Audit Logs
  'history:read': [Role.SUPER_ADMIN, Role.ADMIN],
  'audit:read': [Role.SUPER_ADMIN, Role.ADMIN],

  // Dashboard
  'dashboard:read': [Role.SUPER_ADMIN, Role.ADMIN, Role.MANAGER, Role.USER],

  // Subscriptions
  'subscriptions:read': [Role.SUPER_ADMIN, Role.ADMIN],
  'subscriptions:update': [Role.SUPER_ADMIN, Role.ADMIN],

  // Notifications
  'notifications:read': [Role.SUPER_ADMIN, Role.ADMIN, Role.MANAGER, Role.USER],

  // Admin
  'admin:access': [Role.SUPER_ADMIN],
} as const;

export type Permission = keyof typeof PERMISSIONS;

/**
 * Plan limits for each subscription tier.
 */
export const PLAN_LIMITS: Record<PlanTier, PlanLimits> = {
  [PlanTier.FREE]: {
    maxUsers: 3,
    maxCategories: 5,
    maxForms: 5,
    maxRecords: 50,
    maxStorageMB: 100,
    maxAttachments: 20,
    features: ['basic_vault', 'search'],
  },
  [PlanTier.PRO]: {
    maxUsers: 10,
    maxCategories: 25,
    maxForms: 25,
    maxRecords: 500,
    maxStorageMB: 1024,
    maxAttachments: 200,
    features: ['basic_vault', 'search', 'tags', 'folders', 'export', 'history'],
  },
  [PlanTier.BUSINESS]: {
    maxUsers: 50,
    maxCategories: 100,
    maxForms: 100,
    maxRecords: 5000,
    maxStorageMB: 10240,
    maxAttachments: 1000,
    features: ['basic_vault', 'search', 'tags', 'folders', 'export', 'history', 'audit_logs', 'api_access', 'priority_support'],
  },
  [PlanTier.ENTERPRISE]: {
    maxUsers: -1, // unlimited
    maxCategories: -1,
    maxForms: -1,
    maxRecords: -1,
    maxStorageMB: -1,
    maxAttachments: -1,
    features: ['basic_vault', 'search', 'tags', 'folders', 'export', 'history', 'audit_logs', 'api_access', 'priority_support', 'sso', 'custom_roles', 'dedicated_support'],
  },
};

export interface PlanLimits {
  maxUsers: number;       // -1 = unlimited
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
export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,
} as const;

/**
 * Rate limiting defaults
 */
export const RATE_LIMITS = {
  GLOBAL: { limit: 100, ttl: 60 },
  AUTH_LOGIN: { limit: 5, ttl: 60 },
  AUTH_REGISTER: { limit: 3, ttl: 60 },
  AUTH_FORGOT_PASSWORD: { limit: 3, ttl: 60 },
} as const;

/**
 * Redis key prefixes
 */
export const REDIS_KEYS = {
  JWT_BLACKLIST: 'jwt:blacklist:',
  OTP: 'otp:',
  REFRESH_TOKEN: 'refresh:',
  DASHBOARD_CACHE: 'dashboard:',
  CATEGORIES_CACHE: 'categories:',
  RATE_LIMIT: 'rate:',
} as const;

/**
 * Cache TTL in seconds
 */
export const CACHE_TTL = {
  DASHBOARD: 60,        // 1 minute
  CATEGORIES: 300,      // 5 minutes
  FORMS_LIST: 300,      // 5 minutes
  PLANS: 3600,          // 1 hour
} as const;
