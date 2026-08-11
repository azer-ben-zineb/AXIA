import { z } from 'zod';
import { FieldType, Role, Status, NotificationType, PaymentMethod } from '../types/enums';
export declare const loginSchema: z.ZodObject<{
    email: z.ZodString;
    password: z.ZodString;
}, "strip", z.ZodTypeAny, {
    email?: string;
    password?: string;
}, {
    email?: string;
    password?: string;
}>;
export declare const registerSchema: z.ZodEffects<z.ZodObject<{
    name: z.ZodString;
    email: z.ZodString;
    password: z.ZodString;
    confirmPassword: z.ZodString;
    companyName: z.ZodString;
    phone: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    email?: string;
    password?: string;
    name?: string;
    confirmPassword?: string;
    companyName?: string;
    phone?: string;
}, {
    email?: string;
    password?: string;
    name?: string;
    confirmPassword?: string;
    companyName?: string;
    phone?: string;
}>, {
    email?: string;
    password?: string;
    name?: string;
    confirmPassword?: string;
    companyName?: string;
    phone?: string;
}, {
    email?: string;
    password?: string;
    name?: string;
    confirmPassword?: string;
    companyName?: string;
    phone?: string;
}>;
export declare const forgotPasswordSchema: z.ZodObject<{
    email: z.ZodString;
}, "strip", z.ZodTypeAny, {
    email?: string;
}, {
    email?: string;
}>;
export declare const resetPasswordSchema: z.ZodEffects<z.ZodObject<{
    token: z.ZodString;
    password: z.ZodString;
    confirmPassword: z.ZodString;
}, "strip", z.ZodTypeAny, {
    password?: string;
    confirmPassword?: string;
    token?: string;
}, {
    password?: string;
    confirmPassword?: string;
    token?: string;
}>, {
    password?: string;
    confirmPassword?: string;
    token?: string;
}, {
    password?: string;
    confirmPassword?: string;
    token?: string;
}>;
export declare const createUserSchema: z.ZodObject<{
    name: z.ZodString;
    email: z.ZodString;
    password: z.ZodString;
    phone: z.ZodOptional<z.ZodString>;
    role: z.ZodDefault<z.ZodNativeEnum<typeof Role>>;
}, "strip", z.ZodTypeAny, {
    email?: string;
    password?: string;
    name?: string;
    phone?: string;
    role?: Role;
}, {
    email?: string;
    password?: string;
    name?: string;
    phone?: string;
    role?: Role;
}>;
export declare const updateUserSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    email: z.ZodOptional<z.ZodString>;
    phone: z.ZodOptional<z.ZodString>;
    role: z.ZodOptional<z.ZodNativeEnum<typeof Role>>;
    status: z.ZodOptional<z.ZodNativeEnum<typeof Status>>;
}, "strip", z.ZodTypeAny, {
    email?: string;
    status?: Status;
    name?: string;
    phone?: string;
    role?: Role;
}, {
    email?: string;
    status?: Status;
    name?: string;
    phone?: string;
    role?: Role;
}>;
export declare const createCompanySchema: z.ZodObject<{
    name: z.ZodString;
    address: z.ZodOptional<z.ZodString>;
    country: z.ZodOptional<z.ZodString>;
    currency: z.ZodDefault<z.ZodString>;
    language: z.ZodDefault<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    name?: string;
    address?: string;
    country?: string;
    currency?: string;
    language?: string;
}, {
    name?: string;
    address?: string;
    country?: string;
    currency?: string;
    language?: string;
}>;
export declare const updateCompanySchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    address: z.ZodOptional<z.ZodString>;
    country: z.ZodOptional<z.ZodString>;
    currency: z.ZodOptional<z.ZodString>;
    language: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    name?: string;
    address?: string;
    country?: string;
    currency?: string;
    language?: string;
}, {
    name?: string;
    address?: string;
    country?: string;
    currency?: string;
    language?: string;
}>;
export declare const createCategorySchema: z.ZodObject<{
    name: z.ZodString;
    icon: z.ZodOptional<z.ZodString>;
    color: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodString>;
    parentId: z.ZodNullable<z.ZodOptional<z.ZodString>>;
}, "strip", z.ZodTypeAny, {
    name?: string;
    icon?: string;
    color?: string;
    description?: string;
    parentId?: string;
}, {
    name?: string;
    icon?: string;
    color?: string;
    description?: string;
    parentId?: string;
}>;
export declare const updateCategorySchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    icon: z.ZodOptional<z.ZodOptional<z.ZodString>>;
    color: z.ZodOptional<z.ZodOptional<z.ZodString>>;
    description: z.ZodOptional<z.ZodOptional<z.ZodString>>;
    parentId: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
}, "strip", z.ZodTypeAny, {
    name?: string;
    icon?: string;
    color?: string;
    description?: string;
    parentId?: string;
}, {
    name?: string;
    icon?: string;
    color?: string;
    description?: string;
    parentId?: string;
}>;
export declare const formFieldSchema: z.ZodObject<{
    label: z.ZodString;
    type: z.ZodNativeEnum<typeof FieldType>;
    required: z.ZodDefault<z.ZodBoolean>;
    order: z.ZodNumber;
    placeholder: z.ZodOptional<z.ZodString>;
    defaultValue: z.ZodOptional<z.ZodAny>;
    options: z.ZodOptional<z.ZodArray<z.ZodObject<{
        label: z.ZodString;
        value: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        value?: string;
        label?: string;
    }, {
        value?: string;
        label?: string;
    }>, "many">>;
    validations: z.ZodOptional<z.ZodObject<{
        minLength: z.ZodOptional<z.ZodNumber>;
        maxLength: z.ZodOptional<z.ZodNumber>;
        min: z.ZodOptional<z.ZodNumber>;
        max: z.ZodOptional<z.ZodNumber>;
        pattern: z.ZodOptional<z.ZodString>;
        patternMessage: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        minLength?: number;
        maxLength?: number;
        min?: number;
        max?: number;
        pattern?: string;
        patternMessage?: string;
    }, {
        minLength?: number;
        maxLength?: number;
        min?: number;
        max?: number;
        pattern?: string;
        patternMessage?: string;
    }>>;
}, "strip", z.ZodTypeAny, {
    type?: FieldType;
    options?: {
        value?: string;
        label?: string;
    }[];
    label?: string;
    required?: boolean;
    order?: number;
    placeholder?: string;
    defaultValue?: any;
    validations?: {
        minLength?: number;
        maxLength?: number;
        min?: number;
        max?: number;
        pattern?: string;
        patternMessage?: string;
    };
}, {
    type?: FieldType;
    options?: {
        value?: string;
        label?: string;
    }[];
    label?: string;
    required?: boolean;
    order?: number;
    placeholder?: string;
    defaultValue?: any;
    validations?: {
        minLength?: number;
        maxLength?: number;
        min?: number;
        max?: number;
        pattern?: string;
        patternMessage?: string;
    };
}>;
export declare const createDynamicFormSchema: z.ZodObject<{
    name: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
    categoryId: z.ZodString;
    fields: z.ZodArray<z.ZodObject<{
        label: z.ZodString;
        type: z.ZodNativeEnum<typeof FieldType>;
        required: z.ZodDefault<z.ZodBoolean>;
        order: z.ZodNumber;
        placeholder: z.ZodOptional<z.ZodString>;
        defaultValue: z.ZodOptional<z.ZodAny>;
        options: z.ZodOptional<z.ZodArray<z.ZodObject<{
            label: z.ZodString;
            value: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            value?: string;
            label?: string;
        }, {
            value?: string;
            label?: string;
        }>, "many">>;
        validations: z.ZodOptional<z.ZodObject<{
            minLength: z.ZodOptional<z.ZodNumber>;
            maxLength: z.ZodOptional<z.ZodNumber>;
            min: z.ZodOptional<z.ZodNumber>;
            max: z.ZodOptional<z.ZodNumber>;
            pattern: z.ZodOptional<z.ZodString>;
            patternMessage: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            minLength?: number;
            maxLength?: number;
            min?: number;
            max?: number;
            pattern?: string;
            patternMessage?: string;
        }, {
            minLength?: number;
            maxLength?: number;
            min?: number;
            max?: number;
            pattern?: string;
            patternMessage?: string;
        }>>;
    }, "strip", z.ZodTypeAny, {
        type?: FieldType;
        options?: {
            value?: string;
            label?: string;
        }[];
        label?: string;
        required?: boolean;
        order?: number;
        placeholder?: string;
        defaultValue?: any;
        validations?: {
            minLength?: number;
            maxLength?: number;
            min?: number;
            max?: number;
            pattern?: string;
            patternMessage?: string;
        };
    }, {
        type?: FieldType;
        options?: {
            value?: string;
            label?: string;
        }[];
        label?: string;
        required?: boolean;
        order?: number;
        placeholder?: string;
        defaultValue?: any;
        validations?: {
            minLength?: number;
            maxLength?: number;
            min?: number;
            max?: number;
            pattern?: string;
            patternMessage?: string;
        };
    }>, "many">;
}, "strip", z.ZodTypeAny, {
    name?: string;
    description?: string;
    categoryId?: string;
    fields?: {
        type?: FieldType;
        options?: {
            value?: string;
            label?: string;
        }[];
        label?: string;
        required?: boolean;
        order?: number;
        placeholder?: string;
        defaultValue?: any;
        validations?: {
            minLength?: number;
            maxLength?: number;
            min?: number;
            max?: number;
            pattern?: string;
            patternMessage?: string;
        };
    }[];
}, {
    name?: string;
    description?: string;
    categoryId?: string;
    fields?: {
        type?: FieldType;
        options?: {
            value?: string;
            label?: string;
        }[];
        label?: string;
        required?: boolean;
        order?: number;
        placeholder?: string;
        defaultValue?: any;
        validations?: {
            minLength?: number;
            maxLength?: number;
            min?: number;
            max?: number;
            pattern?: string;
            patternMessage?: string;
        };
    }[];
}>;
export declare const updateDynamicFormSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodString>;
    categoryId: z.ZodOptional<z.ZodString>;
    status: z.ZodOptional<z.ZodNativeEnum<typeof Status>>;
    fields: z.ZodOptional<z.ZodArray<z.ZodObject<{
        label: z.ZodString;
        type: z.ZodNativeEnum<typeof FieldType>;
        required: z.ZodDefault<z.ZodBoolean>;
        order: z.ZodNumber;
        placeholder: z.ZodOptional<z.ZodString>;
        defaultValue: z.ZodOptional<z.ZodAny>;
        options: z.ZodOptional<z.ZodArray<z.ZodObject<{
            label: z.ZodString;
            value: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            value?: string;
            label?: string;
        }, {
            value?: string;
            label?: string;
        }>, "many">>;
        validations: z.ZodOptional<z.ZodObject<{
            minLength: z.ZodOptional<z.ZodNumber>;
            maxLength: z.ZodOptional<z.ZodNumber>;
            min: z.ZodOptional<z.ZodNumber>;
            max: z.ZodOptional<z.ZodNumber>;
            pattern: z.ZodOptional<z.ZodString>;
            patternMessage: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            minLength?: number;
            maxLength?: number;
            min?: number;
            max?: number;
            pattern?: string;
            patternMessage?: string;
        }, {
            minLength?: number;
            maxLength?: number;
            min?: number;
            max?: number;
            pattern?: string;
            patternMessage?: string;
        }>>;
    }, "strip", z.ZodTypeAny, {
        type?: FieldType;
        options?: {
            value?: string;
            label?: string;
        }[];
        label?: string;
        required?: boolean;
        order?: number;
        placeholder?: string;
        defaultValue?: any;
        validations?: {
            minLength?: number;
            maxLength?: number;
            min?: number;
            max?: number;
            pattern?: string;
            patternMessage?: string;
        };
    }, {
        type?: FieldType;
        options?: {
            value?: string;
            label?: string;
        }[];
        label?: string;
        required?: boolean;
        order?: number;
        placeholder?: string;
        defaultValue?: any;
        validations?: {
            minLength?: number;
            maxLength?: number;
            min?: number;
            max?: number;
            pattern?: string;
            patternMessage?: string;
        };
    }>, "many">>;
}, "strip", z.ZodTypeAny, {
    status?: Status;
    name?: string;
    description?: string;
    categoryId?: string;
    fields?: {
        type?: FieldType;
        options?: {
            value?: string;
            label?: string;
        }[];
        label?: string;
        required?: boolean;
        order?: number;
        placeholder?: string;
        defaultValue?: any;
        validations?: {
            minLength?: number;
            maxLength?: number;
            min?: number;
            max?: number;
            pattern?: string;
            patternMessage?: string;
        };
    }[];
}, {
    status?: Status;
    name?: string;
    description?: string;
    categoryId?: string;
    fields?: {
        type?: FieldType;
        options?: {
            value?: string;
            label?: string;
        }[];
        label?: string;
        required?: boolean;
        order?: number;
        placeholder?: string;
        defaultValue?: any;
        validations?: {
            minLength?: number;
            maxLength?: number;
            min?: number;
            max?: number;
            pattern?: string;
            patternMessage?: string;
        };
    }[];
}>;
export declare const createRecordSchema: z.ZodObject<{
    title: z.ZodString;
    formId: z.ZodString;
    values: z.ZodRecord<z.ZodString, z.ZodAny>;
    folderId: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    tagIds: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
}, "strip", z.ZodTypeAny, {
    values?: Record<string, any>;
    title?: string;
    formId?: string;
    folderId?: string;
    tagIds?: string[];
}, {
    values?: Record<string, any>;
    title?: string;
    formId?: string;
    folderId?: string;
    tagIds?: string[];
}>;
export declare const updateRecordSchema: z.ZodObject<{
    title: z.ZodOptional<z.ZodString>;
    values: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
    folderId: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    tagIds: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
}, "strip", z.ZodTypeAny, {
    values?: Record<string, any>;
    title?: string;
    folderId?: string;
    tagIds?: string[];
}, {
    values?: Record<string, any>;
    title?: string;
    folderId?: string;
    tagIds?: string[];
}>;
export declare const createTagSchema: z.ZodObject<{
    name: z.ZodString;
    color: z.ZodString;
}, "strip", z.ZodTypeAny, {
    name?: string;
    color?: string;
}, {
    name?: string;
    color?: string;
}>;
export declare const updateTagSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    color: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    name?: string;
    color?: string;
}, {
    name?: string;
    color?: string;
}>;
export declare const createFolderSchema: z.ZodObject<{
    name: z.ZodString;
    parentId: z.ZodNullable<z.ZodOptional<z.ZodString>>;
}, "strip", z.ZodTypeAny, {
    name?: string;
    parentId?: string;
}, {
    name?: string;
    parentId?: string;
}>;
export declare const updateFolderSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    parentId: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
}, "strip", z.ZodTypeAny, {
    name?: string;
    parentId?: string;
}, {
    name?: string;
    parentId?: string;
}>;
export declare const paginationSchema: z.ZodObject<{
    page: z.ZodDefault<z.ZodNumber>;
    limit: z.ZodDefault<z.ZodNumber>;
    sortBy: z.ZodOptional<z.ZodString>;
    sortOrder: z.ZodDefault<z.ZodEnum<["asc", "desc"]>>;
}, "strip", z.ZodTypeAny, {
    page?: number;
    limit?: number;
    sortBy?: string;
    sortOrder?: "asc" | "desc";
}, {
    page?: number;
    limit?: number;
    sortBy?: string;
    sortOrder?: "asc" | "desc";
}>;
export declare const searchSchema: z.ZodObject<{
    page: z.ZodDefault<z.ZodNumber>;
    limit: z.ZodDefault<z.ZodNumber>;
    sortBy: z.ZodOptional<z.ZodString>;
    sortOrder: z.ZodDefault<z.ZodEnum<["asc", "desc"]>>;
} & {
    q: z.ZodOptional<z.ZodString>;
    categoryId: z.ZodOptional<z.ZodString>;
    formId: z.ZodOptional<z.ZodString>;
    folderId: z.ZodOptional<z.ZodString>;
    tagIds: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    status: z.ZodOptional<z.ZodNativeEnum<typeof Status>>;
    dateFrom: z.ZodOptional<z.ZodString>;
    dateTo: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    status?: Status;
    categoryId?: string;
    formId?: string;
    folderId?: string;
    tagIds?: string[];
    page?: number;
    limit?: number;
    sortBy?: string;
    sortOrder?: "asc" | "desc";
    q?: string;
    dateFrom?: string;
    dateTo?: string;
}, {
    status?: Status;
    categoryId?: string;
    formId?: string;
    folderId?: string;
    tagIds?: string[];
    page?: number;
    limit?: number;
    sortBy?: string;
    sortOrder?: "asc" | "desc";
    q?: string;
    dateFrom?: string;
    dateTo?: string;
}>;
export declare const createSubscriptionSchema: z.ZodObject<{
    planId: z.ZodString;
    paymentMethod: z.ZodDefault<z.ZodNativeEnum<typeof PaymentMethod>>;
}, "strip", z.ZodTypeAny, {
    planId?: string;
    paymentMethod?: PaymentMethod;
}, {
    planId?: string;
    paymentMethod?: PaymentMethod;
}>;
export declare const createNotificationSchema: z.ZodObject<{
    type: z.ZodNativeEnum<typeof NotificationType>;
    recipientId: z.ZodString;
    content: z.ZodString;
}, "strip", z.ZodTypeAny, {
    type?: NotificationType;
    recipientId?: string;
    content?: string;
}, {
    type?: NotificationType;
    recipientId?: string;
    content?: string;
}>;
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
