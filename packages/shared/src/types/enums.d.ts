export declare enum Role {
    SUPER_ADMIN = "SUPER_ADMIN",
    ADMIN = "ADMIN",
    MANAGER = "MANAGER",
    USER = "USER"
}
export declare enum Status {
    ACTIVE = "ACTIVE",
    INACTIVE = "INACTIVE",
    SUSPENDED = "SUSPENDED",
    DELETED = "DELETED"
}
export declare enum FieldType {
    TEXT = "TEXT",
    PASSWORD = "PASSWORD",
    TEXTAREA = "TEXTAREA",
    NUMBER = "NUMBER",
    EMAIL = "EMAIL",
    URL = "URL",
    DATE = "DATE",
    TIME = "TIME",
    CHECKBOX = "CHECKBOX",
    RADIO = "RADIO",
    SELECT = "SELECT",
    MULTI_SELECT = "MULTI_SELECT",
    COLOR = "COLOR",
    FILE = "FILE",
    IMAGE = "IMAGE",
    JSON = "JSON",
    MARKDOWN = "MARKDOWN"
}
export declare enum PlanTier {
    FREE = "FREE",
    PRO = "PRO",
    BUSINESS = "BUSINESS",
    ENTERPRISE = "ENTERPRISE"
}
export declare enum SubscriptionStatus {
    ACTIVE = "ACTIVE",
    CANCELLED = "CANCELLED",
    EXPIRED = "EXPIRED",
    PAST_DUE = "PAST_DUE",
    TRIALING = "TRIALING"
}
export declare enum PaymentStatus {
    PENDING = "PENDING",
    SUCCESS = "SUCCESS",
    FAILED = "FAILED",
    REFUNDED = "REFUNDED"
}
export declare enum PaymentMethod {
    CREDIT_CARD = "CREDIT_CARD",
    BANK_TRANSFER = "BANK_TRANSFER",
    PAYPAL = "PAYPAL"
}
export declare enum NotificationType {
    EMAIL = "EMAIL",
    SMS = "SMS",
    PUSH = "PUSH",
    IN_APP = "IN_APP"
}
export declare enum NotificationStatus {
    PENDING = "PENDING",
    SENT = "SENT",
    READ = "READ",
    FAILED = "FAILED"
}
export declare enum AuditAction {
    CREATE = "CREATE",
    UPDATE = "UPDATE",
    DELETE = "DELETE",
    LOGIN = "LOGIN",
    LOGOUT = "LOGOUT",
    LOGIN_FAILED = "LOGIN_FAILED",
    DOWNLOAD = "DOWNLOAD",
    EXPORT = "EXPORT",
    IMPORT = "IMPORT",
    PASSWORD_RESET = "PASSWORD_RESET",
    PASSWORD_CHANGE = "PASSWORD_CHANGE",
    PERMISSION_CHANGE = "PERMISSION_CHANGE",
    SUBSCRIPTION_CHANGE = "SUBSCRIPTION_CHANGE",
    COMPANY_DISABLED = "COMPANY_DISABLED",
    COMPANY_ENABLED = "COMPANY_ENABLED"
}
export declare enum AuditResult {
    SUCCESS = "SUCCESS",
    FAILURE = "FAILURE"
}
export declare enum EntityType {
    USER = "USER",
    COMPANY = "COMPANY",
    CATEGORY = "CATEGORY",
    DYNAMIC_FORM = "DYNAMIC_FORM",
    FORM_FIELD = "FORM_FIELD",
    RECORD_ENTRY = "RECORD_ENTRY",
    TAG = "TAG",
    FOLDER = "FOLDER",
    ATTACHMENT = "ATTACHMENT",
    SUBSCRIPTION = "SUBSCRIPTION",
    PAYMENT = "PAYMENT",
    NOTIFICATION = "NOTIFICATION"
}
