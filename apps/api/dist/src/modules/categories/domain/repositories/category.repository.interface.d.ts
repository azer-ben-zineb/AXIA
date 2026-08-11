import { Category } from '@prisma/client';
export interface ICategoryRepository {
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
export declare const ICATEGORY_REPOSITORY: unique symbol;
