import type { ICategoryRepository } from '../../domain/repositories/category.repository.interface';
import type { CreateCategoryInput, UpdateCategoryInput } from "@axiavault/shared";
export declare class CategoriesService {
    private readonly categoryRepository;
    constructor(categoryRepository: ICategoryRepository);
    findAll(companyId: string): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        companyId: string;
        icon: string | null;
        color: string | null;
        description: string | null;
        parentId: string | null;
    }[]>;
    findOne(id: string, companyId: string): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        companyId: string;
        icon: string | null;
        color: string | null;
        description: string | null;
        parentId: string | null;
    }>;
    create(dto: CreateCategoryInput & {
        companyId: string;
    }): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        companyId: string;
        icon: string | null;
        color: string | null;
        description: string | null;
        parentId: string | null;
    }>;
    update(id: string, companyId: string, dto: UpdateCategoryInput): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        companyId: string;
        icon: string | null;
        color: string | null;
        description: string | null;
        parentId: string | null;
    }>;
    remove(id: string, companyId: string): Promise<{
        message: string;
    }>;
}
