import { RecordsService } from '../application/use-cases/records.service';
import type { UserPayload } from '../../../common/decorators/current-user.decorator';
export declare class RecordsController {
    private readonly recordsService;
    constructor(recordsService: RecordsService);
    findAll(user: UserPayload, page?: number, limit?: number, search?: string, categoryId?: string, formId?: string, folderId?: string, tagIds?: string): Promise<{
        records: import("../domain/repositories/record.repository.interface").RecordEntryWithDetails[];
        meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    exportRecords(user: UserPayload, format?: 'json' | 'csv'): Promise<string | {
        id: string;
        title: string;
        formName: any;
        categoryName: any;
        folderName: any;
        values: import("@prisma/client/runtime/library").JsonValue;
        createdAt: Date;
    }[]>;
    importRecords(user: UserPayload, dto: {
        items: Array<{
            title: string;
            formId: string;
            values: any;
        }>;
    }): Promise<{
        importedCount: number;
        imported: any[];
    }>;
    findOne(id: string, user: UserPayload): Promise<import("../domain/repositories/record.repository.interface").RecordEntryWithDetails>;
    create(dto: any, user: UserPayload): Promise<import("../domain/repositories/record.repository.interface").RecordEntryWithDetails>;
    update(id: string, dto: any, user: UserPayload): Promise<import("../domain/repositories/record.repository.interface").RecordEntryWithDetails>;
    remove(id: string, user: UserPayload): Promise<{
        message: string;
    }>;
}
