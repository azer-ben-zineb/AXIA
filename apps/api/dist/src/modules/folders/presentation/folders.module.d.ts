import { PrismaService } from '../../../prisma/prisma.service';
import type { UserPayload } from '../../../common/decorators/current-user.decorator';
export declare class FoldersService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    findAll(companyId: string): Promise<({
        children: {
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            companyId: string;
            parentId: string | null;
        }[];
        _count: {
            recordEntries: number;
        };
    } & {
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        companyId: string;
        parentId: string | null;
    })[]>;
    create(data: {
        name: string;
        parentId?: string | null;
        companyId: string;
    }): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        companyId: string;
        parentId: string | null;
    }>;
    update(id: string, companyId: string, data: {
        name?: string;
        parentId?: string | null;
    }): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        companyId: string;
        parentId: string | null;
    }>;
    remove(id: string, companyId: string): Promise<{
        message: string;
    }>;
}
export declare class FoldersController {
    private readonly foldersService;
    constructor(foldersService: FoldersService);
    findAll(user: UserPayload): Promise<({
        children: {
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            companyId: string;
            parentId: string | null;
        }[];
        _count: {
            recordEntries: number;
        };
    } & {
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        companyId: string;
        parentId: string | null;
    })[]>;
    create(dto: any, user: UserPayload): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        companyId: string;
        parentId: string | null;
    }>;
    update(id: string, dto: any, user: UserPayload): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        companyId: string;
        parentId: string | null;
    }>;
    remove(id: string, user: UserPayload): Promise<{
        message: string;
    }>;
}
export declare class FoldersModule {
}
