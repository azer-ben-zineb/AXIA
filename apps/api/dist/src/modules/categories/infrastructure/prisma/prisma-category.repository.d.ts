import { Category } from '@prisma/client';
import { PrismaService } from '../../../../prisma/prisma.service';
import { ICategoryRepository } from '../../domain/repositories/category.repository.interface';
export declare class PrismaCategoryRepository implements ICategoryRepository {
    private readonly prisma;
    constructor(prisma: PrismaService);
    findAll(companyId: string): Promise<Category[]>;
    findById(id: string, companyId: string): Promise<Category | null>;
    create(data: {
        name: string;
        icon?: string;
        color?: string;
        description?: string;
        companyId: string;
        parentId?: string | null;
    }): Promise<Category>;
    update(id: string, companyId: string, data: Partial<Category>): Promise<Category>;
    delete(id: string, companyId: string): Promise<void>;
}
