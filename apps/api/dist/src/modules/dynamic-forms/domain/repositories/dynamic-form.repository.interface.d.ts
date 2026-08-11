import { DynamicForm, FormField } from '@prisma/client';
export type DynamicFormWithFields = DynamicForm & {
    fields: FormField[];
    category?: any;
};
export interface IDynamicFormRepository {
    findAll(companyId: string, categoryId?: string): Promise<DynamicFormWithFields[]>;
    findById(id: string, companyId: string): Promise<DynamicFormWithFields | null>;
    create(data: {
        name: string;
        description?: string;
        categoryId: string;
        companyId: string;
        fields: Array<{
            label: string;
            type: any;
            required?: boolean;
            order: number;
            placeholder?: string;
            defaultValue?: any;
            options?: any;
            validations?: any;
        }>;
    }): Promise<DynamicFormWithFields>;
    update(id: string, companyId: string, data: {
        name?: string;
        description?: string;
        categoryId?: string;
        status?: any;
        fields?: Array<{
            id?: string;
            label: string;
            type: any;
            required?: boolean;
            order: number;
            placeholder?: string;
            defaultValue?: any;
            options?: any;
            validations?: any;
        }>;
    }): Promise<DynamicFormWithFields>;
    delete(id: string, companyId: string): Promise<void>;
}
export declare const IDYNAMIC_FORM_REPOSITORY: unique symbol;
