"use strict";
/**
 * AzerDataVolt — Shared Enums
 * Used across backend and frontend for type safety.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.EntityType = exports.AuditResult = exports.AuditAction = exports.NotificationStatus = exports.NotificationType = exports.PaymentMethod = exports.PaymentStatus = exports.SubscriptionStatus = exports.PlanTier = exports.FieldType = exports.EmployeeRequestStatus = exports.SubscriptionRequestStatus = exports.Status = exports.Role = void 0;
/** User roles within the system */
var Role;
(function (Role) {
    Role["SUPER_ADMIN"] = "SUPER_ADMIN";
    Role["ADMIN"] = "ADMIN";
    Role["MANAGER"] = "MANAGER";
    Role["USER"] = "USER";
})(Role || (exports.Role = Role = {}));
/** Company/User status */
var Status;
(function (Status) {
    Status["PENDING"] = "PENDING";
    Status["ACTIVE"] = "ACTIVE";
    Status["INACTIVE"] = "INACTIVE";
    Status["SUSPENDED"] = "SUSPENDED";
    Status["REJECTED"] = "REJECTED";
    Status["DELETED"] = "DELETED";
})(Status || (exports.Status = Status = {}));
/** Subscription request review status */
var SubscriptionRequestStatus;
(function (SubscriptionRequestStatus) {
    SubscriptionRequestStatus["PENDING"] = "PENDING";
    SubscriptionRequestStatus["APPROVED"] = "APPROVED";
    SubscriptionRequestStatus["REJECTED"] = "REJECTED";
})(SubscriptionRequestStatus || (exports.SubscriptionRequestStatus = SubscriptionRequestStatus = {}));
/** Employee request review status */
var EmployeeRequestStatus;
(function (EmployeeRequestStatus) {
    EmployeeRequestStatus["PENDING"] = "PENDING";
    EmployeeRequestStatus["APPROVED"] = "APPROVED";
    EmployeeRequestStatus["REJECTED"] = "REJECTED";
})(EmployeeRequestStatus || (exports.EmployeeRequestStatus = EmployeeRequestStatus = {}));
/** Supported field types for dynamic forms */
var FieldType;
(function (FieldType) {
    FieldType["TEXT"] = "TEXT";
    FieldType["PASSWORD"] = "PASSWORD";
    FieldType["TEXTAREA"] = "TEXTAREA";
    FieldType["NUMBER"] = "NUMBER";
    FieldType["EMAIL"] = "EMAIL";
    FieldType["URL"] = "URL";
    FieldType["DATE"] = "DATE";
    FieldType["TIME"] = "TIME";
    FieldType["CHECKBOX"] = "CHECKBOX";
    FieldType["RADIO"] = "RADIO";
    FieldType["SELECT"] = "SELECT";
    FieldType["MULTI_SELECT"] = "MULTI_SELECT";
    FieldType["COLOR"] = "COLOR";
    FieldType["FILE"] = "FILE";
    FieldType["IMAGE"] = "IMAGE";
    FieldType["JSON"] = "JSON";
    FieldType["MARKDOWN"] = "MARKDOWN";
})(FieldType || (exports.FieldType = FieldType = {}));
/** Subscription plan tiers */
var PlanTier;
(function (PlanTier) {
    PlanTier["FREE"] = "FREE";
    PlanTier["PRO"] = "PRO";
    PlanTier["BUSINESS"] = "BUSINESS";
    PlanTier["ENTERPRISE"] = "ENTERPRISE";
})(PlanTier || (exports.PlanTier = PlanTier = {}));
/** Subscription status */
var SubscriptionStatus;
(function (SubscriptionStatus) {
    SubscriptionStatus["ACTIVE"] = "ACTIVE";
    SubscriptionStatus["CANCELLED"] = "CANCELLED";
    SubscriptionStatus["EXPIRED"] = "EXPIRED";
    SubscriptionStatus["PAST_DUE"] = "PAST_DUE";
    SubscriptionStatus["TRIALING"] = "TRIALING";
})(SubscriptionStatus || (exports.SubscriptionStatus = SubscriptionStatus = {}));
/** Payment status */
var PaymentStatus;
(function (PaymentStatus) {
    PaymentStatus["PENDING"] = "PENDING";
    PaymentStatus["SUCCESS"] = "SUCCESS";
    PaymentStatus["FAILED"] = "FAILED";
    PaymentStatus["REFUNDED"] = "REFUNDED";
})(PaymentStatus || (exports.PaymentStatus = PaymentStatus = {}));
/** Payment method (simulated) */
var PaymentMethod;
(function (PaymentMethod) {
    PaymentMethod["CREDIT_CARD"] = "CREDIT_CARD";
    PaymentMethod["BANK_TRANSFER"] = "BANK_TRANSFER";
    PaymentMethod["PAYPAL"] = "PAYPAL";
})(PaymentMethod || (exports.PaymentMethod = PaymentMethod = {}));
/** Notification types */
var NotificationType;
(function (NotificationType) {
    NotificationType["EMAIL"] = "EMAIL";
    NotificationType["SMS"] = "SMS";
    NotificationType["PUSH"] = "PUSH";
    NotificationType["IN_APP"] = "IN_APP";
})(NotificationType || (exports.NotificationType = NotificationType = {}));
/** Notification status */
var NotificationStatus;
(function (NotificationStatus) {
    NotificationStatus["PENDING"] = "PENDING";
    NotificationStatus["SENT"] = "SENT";
    NotificationStatus["READ"] = "READ";
    NotificationStatus["FAILED"] = "FAILED";
})(NotificationStatus || (exports.NotificationStatus = NotificationStatus = {}));
/** Audit log action types */
var AuditAction;
(function (AuditAction) {
    AuditAction["CREATE"] = "CREATE";
    AuditAction["UPDATE"] = "UPDATE";
    AuditAction["DELETE"] = "DELETE";
    AuditAction["LOGIN"] = "LOGIN";
    AuditAction["LOGOUT"] = "LOGOUT";
    AuditAction["LOGIN_FAILED"] = "LOGIN_FAILED";
    AuditAction["DOWNLOAD"] = "DOWNLOAD";
    AuditAction["EXPORT"] = "EXPORT";
    AuditAction["IMPORT"] = "IMPORT";
    AuditAction["PASSWORD_RESET"] = "PASSWORD_RESET";
    AuditAction["PASSWORD_CHANGE"] = "PASSWORD_CHANGE";
    AuditAction["PERMISSION_CHANGE"] = "PERMISSION_CHANGE";
    AuditAction["SUBSCRIPTION_CHANGE"] = "SUBSCRIPTION_CHANGE";
    AuditAction["COMPANY_DISABLED"] = "COMPANY_DISABLED";
    AuditAction["COMPANY_ENABLED"] = "COMPANY_ENABLED";
    AuditAction["SUBSCRIPTION_REQUEST"] = "SUBSCRIPTION_REQUEST";
    AuditAction["COMPANY_APPROVED"] = "COMPANY_APPROVED";
    AuditAction["COMPANY_REJECTED"] = "COMPANY_REJECTED";
    AuditAction["EMPLOYEE_REQUEST"] = "EMPLOYEE_REQUEST";
    AuditAction["EMPLOYEE_APPROVED"] = "EMPLOYEE_APPROVED";
    AuditAction["EMPLOYEE_REJECTED"] = "EMPLOYEE_REJECTED";
    AuditAction["ACTIVATION"] = "ACTIVATION";
})(AuditAction || (exports.AuditAction = AuditAction = {}));
/** Audit log result */
var AuditResult;
(function (AuditResult) {
    AuditResult["SUCCESS"] = "SUCCESS";
    AuditResult["FAILURE"] = "FAILURE";
})(AuditResult || (exports.AuditResult = AuditResult = {}));
/** Entity types for audit logs */
var EntityType;
(function (EntityType) {
    EntityType["USER"] = "USER";
    EntityType["COMPANY"] = "COMPANY";
    EntityType["CATEGORY"] = "CATEGORY";
    EntityType["DYNAMIC_FORM"] = "DYNAMIC_FORM";
    EntityType["FORM_FIELD"] = "FORM_FIELD";
    EntityType["RECORD_ENTRY"] = "RECORD_ENTRY";
    EntityType["ATTACHMENT"] = "ATTACHMENT";
    EntityType["SUBSCRIPTION"] = "SUBSCRIPTION";
    EntityType["SUBSCRIPTION_REQUEST"] = "SUBSCRIPTION_REQUEST";
    EntityType["EMPLOYEE_REQUEST"] = "EMPLOYEE_REQUEST";
    EntityType["ACTIVATION_TOKEN"] = "ACTIVATION_TOKEN";
    EntityType["PAYMENT"] = "PAYMENT";
    EntityType["NOTIFICATION"] = "NOTIFICATION";
})(EntityType || (exports.EntityType = EntityType = {}));
