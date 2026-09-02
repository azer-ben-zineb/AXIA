"use strict";
/**
 * AzerDataVolt — Shared Zod Schemas
 * Validation schemas used by both backend (NestJS) and frontend (React Hook Form).
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.createNotificationSchema = exports.createSubscriptionSchema = exports.searchSchema = exports.paginationSchema = exports.updateFolderSchema = exports.createFolderSchema = exports.updateTagSchema = exports.createTagSchema = exports.updateRecordSchema = exports.createRecordSchema = exports.updateDynamicFormSchema = exports.createDynamicFormSchema = exports.formFieldSchema = exports.updateCategorySchema = exports.createCategorySchema = exports.updateCompanySchema = exports.createCompanySchema = exports.updateUserSchema = exports.createUserSchema = exports.resetPasswordSchema = exports.forgotPasswordSchema = exports.registerSchema = exports.loginSchema = void 0;
const zod_1 = require("zod");
const enums_1 = require("../types/enums");
// ─── Auth Schemas ────────────────────────────────────────────────
exports.loginSchema = zod_1.z.object({
    email: zod_1.z.string().email('Invalid email address'),
    password: zod_1.z.string().min(8, 'Password must be at least 8 characters'),
});
exports.registerSchema = zod_1.z.object({
    name: zod_1.z.string().min(2, 'Name must be at least 2 characters').max(100),
    email: zod_1.z.string().email('Invalid email address'),
    password: zod_1.z
        .string()
        .min(8, 'Password must be at least 8 characters')
        .max(128)
        .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()_\-+=])[A-Za-z\d@$!%*?&#^()_\-+=]{8,}$/, 'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'),
    confirmPassword: zod_1.z.string(),
    companyName: zod_1.z.string().min(2, 'Company name must be at least 2 characters').max(200),
    phone: zod_1.z.string().optional(),
}).refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
});
exports.forgotPasswordSchema = zod_1.z.object({
    email: zod_1.z.string().email('Invalid email address'),
});
exports.resetPasswordSchema = zod_1.z.object({
    token: zod_1.z.string().min(1, 'Token is required'),
    password: zod_1.z
        .string()
        .min(8, 'Password must be at least 8 characters')
        .max(128)
        .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()_\-+=])[A-Za-z\d@$!%*?&#^()_\-+=]{8,}$/, 'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'),
    confirmPassword: zod_1.z.string(),
}).refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
});
// ─── User Schemas ────────────────────────────────────────────────
exports.createUserSchema = zod_1.z.object({
    name: zod_1.z.string().min(2).max(100),
    email: zod_1.z.string().email(),
    password: zod_1.z.string().min(8).max(128),
    phone: zod_1.z.string().optional(),
    role: zod_1.z.nativeEnum(enums_1.Role).default(enums_1.Role.USER),
});
exports.updateUserSchema = zod_1.z.object({
    name: zod_1.z.string().min(2).max(100).optional(),
    email: zod_1.z.string().email().optional(),
    phone: zod_1.z.string().optional(),
    role: zod_1.z.nativeEnum(enums_1.Role).optional(),
    status: zod_1.z.nativeEnum(enums_1.Status).optional(),
});
// ─── Company Schemas ─────────────────────────────────────────────
exports.createCompanySchema = zod_1.z.object({
    name: zod_1.z.string().min(2).max(200),
    address: zod_1.z.string().max(500).optional(),
    country: zod_1.z.string().max(100).optional(),
    currency: zod_1.z.string().max(10).default('EUR'),
    language: zod_1.z.string().max(10).default('fr'),
});
exports.updateCompanySchema = zod_1.z.object({
    name: zod_1.z.string().min(2).max(200).optional(),
    address: zod_1.z.string().max(500).optional(),
    country: zod_1.z.string().max(100).optional(),
    currency: zod_1.z.string().max(10).optional(),
    language: zod_1.z.string().max(10).optional(),
});
// ─── Category Schemas ────────────────────────────────────────────
exports.createCategorySchema = zod_1.z.object({
    name: zod_1.z.string().min(1).max(100),
    icon: zod_1.z.string().max(50).optional(),
    color: zod_1.z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Invalid color hex code').optional(),
    description: zod_1.z.string().max(500).optional(),
    parentId: zod_1.z.string().uuid().optional().nullable(),
});
exports.updateCategorySchema = exports.createCategorySchema.partial();
// ─── Dynamic Form Schemas ────────────────────────────────────────
exports.formFieldSchema = zod_1.z.object({
    label: zod_1.z.string().min(1).max(200),
    type: zod_1.z.nativeEnum(enums_1.FieldType),
    required: zod_1.z.boolean().default(false),
    order: zod_1.z.number().int().min(0),
    placeholder: zod_1.z.string().max(200).optional(),
    defaultValue: zod_1.z.any().optional(),
    options: zod_1.z.array(zod_1.z.object({
        label: zod_1.z.string(),
        value: zod_1.z.string(),
    })).optional(),
    validations: zod_1.z.object({
        minLength: zod_1.z.number().optional(),
        maxLength: zod_1.z.number().optional(),
        min: zod_1.z.number().optional(),
        max: zod_1.z.number().optional(),
        pattern: zod_1.z.string().optional(),
        patternMessage: zod_1.z.string().optional(),
    }).optional(),
});
exports.createDynamicFormSchema = zod_1.z.object({
    name: zod_1.z.string().min(1).max(200),
    description: zod_1.z.string().max(1000).optional(),
    categoryId: zod_1.z.string().uuid(),
    fields: zod_1.z.array(exports.formFieldSchema).min(1, 'Form must have at least one field'),
});
exports.updateDynamicFormSchema = zod_1.z.object({
    name: zod_1.z.string().min(1).max(200).optional(),
    description: zod_1.z.string().max(1000).optional(),
    categoryId: zod_1.z.string().uuid().optional(),
    status: zod_1.z.nativeEnum(enums_1.Status).optional(),
    fields: zod_1.z.array(exports.formFieldSchema).min(1).optional(),
});
// ─── Record Schemas ──────────────────────────────────────────────
exports.createRecordSchema = zod_1.z.object({
    title: zod_1.z.string().min(1).max(300),
    formId: zod_1.z.string().uuid(),
    values: zod_1.z.record(zod_1.z.string(), zod_1.z.any()),
    folderId: zod_1.z.string().uuid().optional().nullable(),
    tagIds: zod_1.z.array(zod_1.z.string().uuid()).optional(),
});
exports.updateRecordSchema = zod_1.z.object({
    title: zod_1.z.string().min(1).max(300).optional(),
    values: zod_1.z.record(zod_1.z.string(), zod_1.z.any()).optional(),
    folderId: zod_1.z.string().uuid().optional().nullable(),
    tagIds: zod_1.z.array(zod_1.z.string().uuid()).optional(),
});
// ─── Tag Schemas ─────────────────────────────────────────────────
exports.createTagSchema = zod_1.z.object({
    name: zod_1.z.string().min(1).max(50),
    color: zod_1.z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Invalid color hex code'),
});
exports.updateTagSchema = exports.createTagSchema.partial();
// ─── Folder Schemas ──────────────────────────────────────────────
exports.createFolderSchema = zod_1.z.object({
    name: zod_1.z.string().min(1).max(200),
    parentId: zod_1.z.string().uuid().optional().nullable(),
});
exports.updateFolderSchema = exports.createFolderSchema.partial();
// ─── Search & Pagination Schemas ─────────────────────────────────
exports.paginationSchema = zod_1.z.object({
    page: zod_1.z.coerce.number().int().min(1).default(1),
    limit: zod_1.z.coerce.number().int().min(1).max(100).default(20),
    sortBy: zod_1.z.string().optional(),
    sortOrder: zod_1.z.enum(['asc', 'desc']).default('desc'),
});
exports.searchSchema = exports.paginationSchema.extend({
    q: zod_1.z.string().optional(),
    categoryId: zod_1.z.string().uuid().optional(),
    formId: zod_1.z.string().uuid().optional(),
    folderId: zod_1.z.string().uuid().optional(),
    tagIds: zod_1.z.array(zod_1.z.string().uuid()).optional(),
    status: zod_1.z.nativeEnum(enums_1.Status).optional(),
    dateFrom: zod_1.z.string().datetime().optional(),
    dateTo: zod_1.z.string().datetime().optional(),
});
// ─── Subscription Schemas ────────────────────────────────────────
exports.createSubscriptionSchema = zod_1.z.object({
    planId: zod_1.z.string().uuid(),
    paymentMethod: zod_1.z.nativeEnum(enums_1.PaymentMethod).default(enums_1.PaymentMethod.CREDIT_CARD),
});
// ─── Notification Schema ─────────────────────────────────────────
exports.createNotificationSchema = zod_1.z.object({
    type: zod_1.z.nativeEnum(enums_1.NotificationType),
    recipientId: zod_1.z.string().uuid(),
    content: zod_1.z.string().min(1).max(2000),
});
