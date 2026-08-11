import { PrismaService } from '../../../prisma/prisma.service';
import type { UserPayload } from '../../../common/decorators/current-user.decorator';
export declare class CompaniesService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    findOne(id: string): Promise<{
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
    }>;
    update(id: string, data: any): Promise<{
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
}
export declare class CompaniesController {
    private readonly companiesService;
    constructor(companiesService: CompaniesService);
    getCurrent(user: UserPayload): Promise<{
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
    }>;
    updateCurrent(user: UserPayload, dto: any): Promise<{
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
}
export declare class CompaniesModule {
}
