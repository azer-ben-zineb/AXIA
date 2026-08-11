import { PrismaService } from '../../../prisma/prisma.service';
import type { UserPayload } from '../../../common/decorators/current-user.decorator';
export declare class SubscriptionsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    getPlans(): Promise<{
        id: string;
        name: string;
        tier: import(".prisma/client").$Enums.PlanTier;
        price: import("@prisma/client/runtime/library").Decimal;
        limits: import("@prisma/client/runtime/library").JsonValue;
        features: import("@prisma/client/runtime/library").JsonValue;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
    }[]>;
    getCurrentSubscription(companyId: string): Promise<{
        plan: {
            id: string;
            name: string;
            tier: import(".prisma/client").$Enums.PlanTier;
            price: import("@prisma/client/runtime/library").Decimal;
            limits: import("@prisma/client/runtime/library").JsonValue;
            features: import("@prisma/client/runtime/library").JsonValue;
            isActive: boolean;
            createdAt: Date;
            updatedAt: Date;
        };
        payments: {
            id: string;
            createdAt: Date;
            status: import(".prisma/client").$Enums.PaymentStatus;
            subscriptionId: string;
            amount: import("@prisma/client/runtime/library").Decimal;
            method: string | null;
            invoiceNumber: string | null;
            paidAt: Date | null;
        }[];
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.SubscriptionStatus;
        companyId: string;
        startDate: Date;
        endDate: Date | null;
        paymentMethod: string | null;
        planId: string;
    }>;
    simulatePaymentAndSubscribe(companyId: string, planId: string, paymentMethod: string): Promise<{
        plan: {
            id: string;
            name: string;
            tier: import(".prisma/client").$Enums.PlanTier;
            price: import("@prisma/client/runtime/library").Decimal;
            limits: import("@prisma/client/runtime/library").JsonValue;
            features: import("@prisma/client/runtime/library").JsonValue;
            isActive: boolean;
            createdAt: Date;
            updatedAt: Date;
        };
        payments: {
            id: string;
            createdAt: Date;
            status: import(".prisma/client").$Enums.PaymentStatus;
            subscriptionId: string;
            amount: import("@prisma/client/runtime/library").Decimal;
            method: string | null;
            invoiceNumber: string | null;
            paidAt: Date | null;
        }[];
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.SubscriptionStatus;
        companyId: string;
        startDate: Date;
        endDate: Date | null;
        paymentMethod: string | null;
        planId: string;
    }>;
}
export declare class SubscriptionsController {
    private readonly subscriptionsService;
    constructor(subscriptionsService: SubscriptionsService);
    getPlans(): Promise<{
        id: string;
        name: string;
        tier: import(".prisma/client").$Enums.PlanTier;
        price: import("@prisma/client/runtime/library").Decimal;
        limits: import("@prisma/client/runtime/library").JsonValue;
        features: import("@prisma/client/runtime/library").JsonValue;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
    }[]>;
    getCurrent(user: UserPayload): Promise<{
        plan: {
            id: string;
            name: string;
            tier: import(".prisma/client").$Enums.PlanTier;
            price: import("@prisma/client/runtime/library").Decimal;
            limits: import("@prisma/client/runtime/library").JsonValue;
            features: import("@prisma/client/runtime/library").JsonValue;
            isActive: boolean;
            createdAt: Date;
            updatedAt: Date;
        };
        payments: {
            id: string;
            createdAt: Date;
            status: import(".prisma/client").$Enums.PaymentStatus;
            subscriptionId: string;
            amount: import("@prisma/client/runtime/library").Decimal;
            method: string | null;
            invoiceNumber: string | null;
            paidAt: Date | null;
        }[];
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.SubscriptionStatus;
        companyId: string;
        startDate: Date;
        endDate: Date | null;
        paymentMethod: string | null;
        planId: string;
    }>;
    subscribe(user: UserPayload, dto: {
        planId: string;
        paymentMethod: string;
    }): Promise<{
        plan: {
            id: string;
            name: string;
            tier: import(".prisma/client").$Enums.PlanTier;
            price: import("@prisma/client/runtime/library").Decimal;
            limits: import("@prisma/client/runtime/library").JsonValue;
            features: import("@prisma/client/runtime/library").JsonValue;
            isActive: boolean;
            createdAt: Date;
            updatedAt: Date;
        };
        payments: {
            id: string;
            createdAt: Date;
            status: import(".prisma/client").$Enums.PaymentStatus;
            subscriptionId: string;
            amount: import("@prisma/client/runtime/library").Decimal;
            method: string | null;
            invoiceNumber: string | null;
            paidAt: Date | null;
        }[];
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.SubscriptionStatus;
        companyId: string;
        startDate: Date;
        endDate: Date | null;
        paymentMethod: string | null;
        planId: string;
    }>;
}
export declare class SubscriptionsModule {
}
