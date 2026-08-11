import { z } from 'zod';
import { FormField } from '@prisma/client';
import type { IDynamicFormRepository } from '../../domain/repositories/dynamic-form.repository.interface';
import type { CreateDynamicFormInput, UpdateDynamicFormInput } from "@axiavault/shared";
export declare class DynamicFormsService {
    private readonly dynamicFormRepository;
    constructor(dynamicFormRepository: IDynamicFormRepository);
    findAll(companyId: string, categoryId?: string): Promise<import("../../domain/repositories/dynamic-form.repository.interface").DynamicFormWithFields[]>;
    findOne(id: string, companyId: string): Promise<import("../../domain/repositories/dynamic-form.repository.interface").DynamicFormWithFields>;
    create(dto: CreateDynamicFormInput & {
        companyId: string;
    }): Promise<import("../../domain/repositories/dynamic-form.repository.interface").DynamicFormWithFields>;
    update(id: string, companyId: string, dto: UpdateDynamicFormInput): Promise<import("../../domain/repositories/dynamic-form.repository.interface").DynamicFormWithFields>;
    remove(id: string, companyId: string): Promise<{
        message: string;
    }>;
    generateZodSchema(fields: FormField[]): z.ZodObject<any>;
    validateSubmission(fields: FormField[], values: Record<string, any>): Record<string, unknown>;
}
