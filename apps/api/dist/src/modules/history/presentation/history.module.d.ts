import { PrismaService } from '../../../prisma/prisma.service';
import type { UserPayload } from '../../../common/decorators/current-user.decorator';
export declare class HistoryService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    getAuditLogs(params: {
        companyId: string | null;
        page: number;
        limit: number;
        entity?: string;
        action?: string;
        type?: 'security' | 'business' | 'all';
    }): Promise<{
        logs: ({
            company: {
                id: string;
                name: string;
            };
            user: {
                id: string;
                name: string;
                email: string;
            };
        } & {
            id: string;
            result: import(".prisma/client").$Enums.AuditResult;
            companyId: string | null;
            userId: string | null;
            ip: string | null;
            userAgent: string | null;
            entity: import(".prisma/client").$Enums.EntityType;
            action: import(".prisma/client").$Enums.AuditAction;
            entityId: string | null;
            oldValue: import("@prisma/client/runtime/library").JsonValue | null;
            newValue: import("@prisma/client/runtime/library").JsonValue | null;
            timestamp: Date;
        })[];
        meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
}
export declare class HistoryController {
    private readonly historyService;
    constructor(historyService: HistoryService);
    getLogs(user: UserPayload, page?: number, limit?: number, entity?: string, action?: string, type?: 'security' | 'business' | 'all'): Promise<{
        logs: ({
            company: {
                id: string;
                name: string;
            };
            user: {
                id: string;
                name: string;
                email: string;
            };
        } & {
            id: string;
            result: import(".prisma/client").$Enums.AuditResult;
            companyId: string | null;
            userId: string | null;
            ip: string | null;
            userAgent: string | null;
            entity: import(".prisma/client").$Enums.EntityType;
            action: import(".prisma/client").$Enums.AuditAction;
            entityId: string | null;
            oldValue: import("@prisma/client/runtime/library").JsonValue | null;
            newValue: import("@prisma/client/runtime/library").JsonValue | null;
            timestamp: Date;
        })[];
        meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
}
export declare class HistoryModule {
}
