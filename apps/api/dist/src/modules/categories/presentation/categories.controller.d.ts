import { CategoriesService } from '../application/use-cases/categories.service';
import type { UserPayload } from '../../../common/decorators/current-user.decorator';
export declare class CategoriesController {
    private readonly categoriesService;
    constructor(categoriesService: CategoriesService);
    findAll(user: UserPayload): Promise<{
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
    findOne(id: string, user: UserPayload): Promise<{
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
    create(dto: any, user: UserPayload): Promise<{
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
    update(id: string, dto: any, user: UserPayload): Promise<{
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
    remove(id: string, user: UserPayload): Promise<{
        message: string;
    }>;
}
