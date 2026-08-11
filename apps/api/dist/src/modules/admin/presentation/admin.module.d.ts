import { PrismaService } from '../../../prisma/prisma.service';
export declare class AdminService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    getAllCompanies(): Promise<({
        subscriptions: ({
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
        })[];
        _count: {
            recordEntries: number;
            users: number;
            categories: number;
        };
    } & {
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.Status;
        address: string | null;
        logo: string | null;
        country: string | null;
        currency: string;
        language: string;
        storageUsed: number;
    })[]>;
    updateCompanyStatus(companyId: string, status: any): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.Status;
        address: string | null;
        logo: string | null;
        country: string | null;
        currency: string;
        language: string;
        storageUsed: number;
    }>;
    overrideSubscriptionPlan(companyId: string, planId: string): Promise<{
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
    deleteCompany(companyId: string): Promise<{
        message: string;
    }>;
}
export declare class AdminController {
    private readonly adminService;
    constructor(adminService: AdminService);
    getCompanies(): Promise<({
        subscriptions: ({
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
        })[];
        _count: {
            recordEntries: number;
            users: number;
            categories: number;
        };
    } & {
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.Status;
        address: string | null;
        logo: string | null;
        country: string | null;
        currency: string;
        language: string;
        storageUsed: number;
    })[]>;
    updateStatus(id: string, dto: {
        status: string;
    }): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.Status;
        address: string | null;
        logo: string | null;
        country: string | null;
        currency: string;
        language: string;
        storageUsed: number;
    }>;
    overridePlan(id: string, dto: {
        planId: string;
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
    deleteCompany(id: string): Promise<{
        message: string;
    }>;
}
export declare class AdminModule {
}
