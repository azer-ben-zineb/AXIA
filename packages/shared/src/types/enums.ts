/**
 * AzerDataVolt — Shared Enums
 * Used across backend and frontend for type safety.
 */

/** User roles within the system */
export enum Role {
  SUPER_ADMIN = 'SUPER_ADMIN',
  ADMIN = 'ADMIN',
  MANAGER = 'MANAGER',
  USER = 'USER',
}

/** Company/User status */
export enum Status {
  PENDING = 'PENDING',
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  SUSPENDED = 'SUSPENDED',
  REJECTED = 'REJECTED',
  DELETED = 'DELETED',
}

/** Subscription request review status */
export enum SubscriptionRequestStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

/** Employee request review status */
export enum EmployeeRequestStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

/** Supported field types for dynamic forms */
export enum FieldType {
  TEXT = 'TEXT',
  PASSWORD = 'PASSWORD',
  TEXTAREA = 'TEXTAREA',
  NUMBER = 'NUMBER',
  EMAIL = 'EMAIL',
  URL = 'URL',
  DATE = 'DATE',
  TIME = 'TIME',
  CHECKBOX = 'CHECKBOX',
  RADIO = 'RADIO',
  SELECT = 'SELECT',
  MULTI_SELECT = 'MULTI_SELECT',
  COLOR = 'COLOR',
  FILE = 'FILE',
  IMAGE = 'IMAGE',
  JSON = 'JSON',
  MARKDOWN = 'MARKDOWN',
}

/** Subscription plan tiers */
export enum PlanTier {
  FREE = 'FREE',
  PRO = 'PRO',
  BUSINESS = 'BUSINESS',
  ENTERPRISE = 'ENTERPRISE',
}

/** Subscription status */
export enum SubscriptionStatus {
  ACTIVE = 'ACTIVE',
  CANCELLED = 'CANCELLED',
  EXPIRED = 'EXPIRED',
  PAST_DUE = 'PAST_DUE',
  TRIALING = 'TRIALING',
}

/** Payment status */
export enum PaymentStatus {
  PENDING = 'PENDING',
  SUCCESS = 'SUCCESS',
  FAILED = 'FAILED',
  REFUNDED = 'REFUNDED',
}

/** Payment method (simulated) */
export enum PaymentMethod {
  CREDIT_CARD = 'CREDIT_CARD',
  BANK_TRANSFER = 'BANK_TRANSFER',
  PAYPAL = 'PAYPAL',
}

/** Notification types */
export enum NotificationType {
  EMAIL = 'EMAIL',
  SMS = 'SMS',
  PUSH = 'PUSH',
  IN_APP = 'IN_APP',
}

/** Notification status */
export enum NotificationStatus {
  PENDING = 'PENDING',
  SENT = 'SENT',
  READ = 'READ',
  FAILED = 'FAILED',
}

/** Audit log action types */
export enum AuditAction {
  CREATE = 'CREATE',
  UPDATE = 'UPDATE',
  DELETE = 'DELETE',
  LOGIN = 'LOGIN',
  LOGOUT = 'LOGOUT',
  LOGIN_FAILED = 'LOGIN_FAILED',
  DOWNLOAD = 'DOWNLOAD',
  EXPORT = 'EXPORT',
  IMPORT = 'IMPORT',
  PASSWORD_RESET = 'PASSWORD_RESET',
  PASSWORD_CHANGE = 'PASSWORD_CHANGE',
  PERMISSION_CHANGE = 'PERMISSION_CHANGE',
  SUBSCRIPTION_CHANGE = 'SUBSCRIPTION_CHANGE',
  COMPANY_DISABLED = 'COMPANY_DISABLED',
  COMPANY_ENABLED = 'COMPANY_ENABLED',
  SUBSCRIPTION_REQUEST = 'SUBSCRIPTION_REQUEST',
  COMPANY_APPROVED = 'COMPANY_APPROVED',
  COMPANY_REJECTED = 'COMPANY_REJECTED',
  EMPLOYEE_REQUEST = 'EMPLOYEE_REQUEST',
  EMPLOYEE_APPROVED = 'EMPLOYEE_APPROVED',
  EMPLOYEE_REJECTED = 'EMPLOYEE_REJECTED',
  ACTIVATION = 'ACTIVATION',
}

/** Audit log result */
export enum AuditResult {
  SUCCESS = 'SUCCESS',
  FAILURE = 'FAILURE',
}

/** Entity types for audit logs */
export enum EntityType {
  USER = 'USER',
  COMPANY = 'COMPANY',
  CATEGORY = 'CATEGORY',
  DYNAMIC_FORM = 'DYNAMIC_FORM',
  FORM_FIELD = 'FORM_FIELD',
  RECORD_ENTRY = 'RECORD_ENTRY',
  ATTACHMENT = 'ATTACHMENT',
  SUBSCRIPTION = 'SUBSCRIPTION',
  SUBSCRIPTION_REQUEST = 'SUBSCRIPTION_REQUEST',
  EMPLOYEE_REQUEST = 'EMPLOYEE_REQUEST',
  ACTIVATION_TOKEN = 'ACTIVATION_TOKEN',
  PAYMENT = 'PAYMENT',
  NOTIFICATION = 'NOTIFICATION',
}
