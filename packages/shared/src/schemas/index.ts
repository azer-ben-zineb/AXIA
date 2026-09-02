/**
 * AzerDataVolt — Shared Zod Schemas
 * Validation schemas used by both backend (NestJS) and frontend (React Hook Form).
 */

import { z } from 'zod';
import { FieldType, Role, Status, NotificationType, PaymentMethod } from '../types/enums';

// ─── Auth Schemas ────────────────────────────────────────────────

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

export const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().email('Invalid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128)
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()_\-+=])[A-Za-z\d@$!%*?&#^()_\-+=]{8,}$/,
      'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character',
    ),
  confirmPassword: z.string(),
  companyName: z.string().min(2, 'Company name must be at least 2 characters').max(200),
  phone: z.string().optional(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

export const forgotPasswordSchema = z.object({
  email: z.string().email('Invalid email address'),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1, 'Token is required'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128)
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()_\-+=])[A-Za-z\d@$!%*?&#^()_\-+=]{8,}$/,
      'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character',
    ),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

// ─── User Schemas ────────────────────────────────────────────────

export const createUserSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  password: z.string().min(8).max(128),
  phone: z.string().optional(),
  role: z.nativeEnum(Role).default(Role.USER),
});

export const updateUserSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  role: z.nativeEnum(Role).optional(),
  status: z.nativeEnum(Status).optional(),
});

// ─── Company Schemas ─────────────────────────────────────────────

export const createCompanySchema = z.object({
  name: z.string().min(2).max(200),
  address: z.string().max(500).optional(),
  country: z.string().max(100).optional(),
  currency: z.string().max(10).default('EUR'),
  language: z.string().max(10).default('fr'),
});

export const updateCompanySchema = z.object({
  name: z.string().min(2).max(200).optional(),
  address: z.string().max(500).optional(),
  country: z.string().max(100).optional(),
  currency: z.string().max(10).optional(),
  language: z.string().max(10).optional(),
});

// ─── Category Schemas ────────────────────────────────────────────

export const createCategorySchema = z.object({
  name: z.string().min(1).max(100),
  icon: z.string().max(50).optional(),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Invalid color hex code').optional(),
  description: z.string().max(500).optional(),
  parentId: z.string().uuid().optional().nullable(),
});

export const updateCategorySchema = createCategorySchema.partial();

// ─── Dynamic Form Schemas ────────────────────────────────────────

export const formFieldSchema = z.object({
  label: z.string().min(1).max(200),
  type: z.nativeEnum(FieldType),
  required: z.boolean().default(false),
  order: z.number().int().min(0),
  placeholder: z.string().max(200).optional(),
  defaultValue: z.any().optional(),
  options: z.array(z.object({
    label: z.string(),
    value: z.string(),
  })).optional(),
  validations: z.object({
    minLength: z.number().optional(),
    maxLength: z.number().optional(),
    min: z.number().optional(),
    max: z.number().optional(),
    pattern: z.string().optional(),
    patternMessage: z.string().optional(),
  }).optional(),
});

export const createDynamicFormSchema = z.object({
  name: z.string().min(1).max(200),
  description: z.string().max(1000).optional(),
  categoryId: z.string().uuid(),
  fields: z.array(formFieldSchema).min(1, 'Form must have at least one field'),
});

export const updateDynamicFormSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  description: z.string().max(1000).optional(),
  categoryId: z.string().uuid().optional(),
  status: z.nativeEnum(Status).optional(),
  fields: z.array(formFieldSchema).min(1).optional(),
});

// ─── Record Schemas ──────────────────────────────────────────────

export const createRecordSchema = z.object({
  title: z.string().min(1).max(300),
  formId: z.string().uuid(),
  values: z.record(z.string(), z.any()),
  folderId: z.string().uuid().optional().nullable(),
  tagIds: z.array(z.string().uuid()).optional(),
});

export const updateRecordSchema = z.object({
  title: z.string().min(1).max(300).optional(),
  values: z.record(z.string(), z.any()).optional(),
  folderId: z.string().uuid().optional().nullable(),
  tagIds: z.array(z.string().uuid()).optional(),
});

// ─── Tag Schemas ─────────────────────────────────────────────────

export const createTagSchema = z.object({
  name: z.string().min(1).max(50),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Invalid color hex code'),
});

export const updateTagSchema = createTagSchema.partial();

// ─── Folder Schemas ──────────────────────────────────────────────

export const createFolderSchema = z.object({
  name: z.string().min(1).max(200),
  parentId: z.string().uuid().optional().nullable(),
});

export const updateFolderSchema = createFolderSchema.partial();

// ─── Search & Pagination Schemas ─────────────────────────────────

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

export const searchSchema = paginationSchema.extend({
  q: z.string().optional(),
  categoryId: z.string().uuid().optional(),
  formId: z.string().uuid().optional(),
  folderId: z.string().uuid().optional(),
  tagIds: z.array(z.string().uuid()).optional(),
  status: z.nativeEnum(Status).optional(),
  dateFrom: z.string().datetime().optional(),
  dateTo: z.string().datetime().optional(),
});

// ─── Subscription Schemas ────────────────────────────────────────

export const createSubscriptionSchema = z.object({
  planId: z.string().uuid(),
  paymentMethod: z.nativeEnum(PaymentMethod).default(PaymentMethod.CREDIT_CARD),
});

// ─── Notification Schema ─────────────────────────────────────────

export const createNotificationSchema = z.object({
  type: z.nativeEnum(NotificationType),
  recipientId: z.string().uuid(),
  content: z.string().min(1).max(2000),
});

// ─── Type exports from schemas ───────────────────────────────────

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type CreateCompanyInput = z.infer<typeof createCompanySchema>;
export type UpdateCompanyInput = z.infer<typeof updateCompanySchema>;
export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;
export type FormFieldInput = z.infer<typeof formFieldSchema>;
export type CreateDynamicFormInput = z.infer<typeof createDynamicFormSchema>;
export type UpdateDynamicFormInput = z.infer<typeof updateDynamicFormSchema>;
export type CreateRecordInput = z.infer<typeof createRecordSchema>;
export type UpdateRecordInput = z.infer<typeof updateRecordSchema>;
export type CreateTagInput = z.infer<typeof createTagSchema>;
export type UpdateTagInput = z.infer<typeof updateTagSchema>;
export type CreateFolderInput = z.infer<typeof createFolderSchema>;
export type UpdateFolderInput = z.infer<typeof updateFolderSchema>;
export type PaginationInput = z.infer<typeof paginationSchema>;
export type SearchInput = z.infer<typeof searchSchema>;
export type CreateSubscriptionInput = z.infer<typeof createSubscriptionSchema>;
