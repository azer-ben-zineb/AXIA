import { PrismaService } from '../../../prisma/prisma.service';
import type { UserPayload } from '../../../common/decorators/current-user.decorator';
export declare class TagsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    findAll(companyId: string): Promise<({
        _count: {
            records: number;
        };
    } & {
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        companyId: string;
        color: string;
    })[]>;
    create(data: {
        name: string;
        color: string;
        companyId: string;
    }): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        companyId: string;
        color: string;
    }>;
    update(id: string, companyId: string, data: {
        name?: string;
        color?: string;
    }): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        companyId: string;
        color: string;
    }>;
    remove(id: string, companyId: string): Promise<{
        message: string;
    }>;
}
export declare class TagsController {
    private readonly tagsService;
    constructor(tagsService: TagsService);
    findAll(user: UserPayload): Promise<({
        _count: {
            records: number;
        };
    } & {
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        companyId: string;
        color: string;
    })[]>;
    create(dto: any, user: UserPayload): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        companyId: string;
        color: string;
    }>;
    update(id: string, dto: any, user: UserPayload): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        companyId: string;
        color: string;
    }>;
    remove(id: string, user: UserPayload): Promise<{
        message: string;
    }>;
}
export declare class TagsModule {
}
