import { PrismaService } from '../../../../prisma/prisma.service';
import { IDynamicFormRepository, DynamicFormWithFields } from '../../domain/repositories/dynamic-form.repository.interface';
export declare class PrismaDynamicFormRepository implements IDynamicFormRepository {
    private readonly prisma;
    constructor(prisma: PrismaService);
    findAll(companyId: string, categoryId?: string): Promise<DynamicFormWithFields[]>;
    findById(id: string, companyId: string): Promise<DynamicFormWithFields | null>;
    create(data: {
        name: string;
        description?: string;
        categoryId: string;
        companyId: string;
        fields: Array<any>;
    }): Promise<DynamicFormWithFields>;
    update(id: string, companyId: string, data: {
        name?: string;
        description?: string;
        categoryId?: string;
        status?: any;
        fields?: Array<any>;
    }): Promise<DynamicFormWithFields>;
    delete(id: string, companyId: string): Promise<void>;
}
