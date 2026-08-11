import type { IRecordRepository } from '../../domain/repositories/record.repository.interface';
import { DynamicFormsService } from '../../../dynamic-forms/application/use-cases/dynamic-forms.service';
import type { CreateRecordInput, UpdateRecordInput } from "@axiavault/shared";
export declare class RecordsService {
    private readonly recordRepository;
    private readonly dynamicFormsService;
    constructor(recordRepository: IRecordRepository, dynamicFormsService: DynamicFormsService);
    findAll(params: {
        companyId: string;
        page: number;
        limit: number;
        search?: string;
        categoryId?: string;
        formId?: string;
        folderId?: string;
        tagIds?: string[];
    }): Promise<{
        records: import("../../domain/repositories/record.repository.interface").RecordEntryWithDetails[];
        meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    findOne(id: string, companyId: string): Promise<import("../../domain/repositories/record.repository.interface").RecordEntryWithDetails>;
    create(dto: CreateRecordInput & {
        companyId: string;
        userId: string;
    }): Promise<import("../../domain/repositories/record.repository.interface").RecordEntryWithDetails>;
    update(id: string, companyId: string, dto: UpdateRecordInput): Promise<import("../../domain/repositories/record.repository.interface").RecordEntryWithDetails>;
    remove(id: string, companyId: string): Promise<{
        message: string;
    }>;
    exportRecords(companyId: string, format?: 'json' | 'csv'): Promise<string | {
        id: string;
        title: string;
        formName: any;
        categoryName: any;
        folderName: any;
        values: import("@prisma/client/runtime/library").JsonValue;
        createdAt: Date;
    }[]>;
    importRecords(companyId: string, userId: string, items: Array<{
        title: string;
        formId: string;
        values: any;
    }>): Promise<{
        importedCount: number;
        imported: any[];
    }>;
}
