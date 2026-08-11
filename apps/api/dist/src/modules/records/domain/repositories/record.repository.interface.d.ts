import { RecordEntry } from '@prisma/client';
export type RecordEntryWithDetails = RecordEntry & {
    form?: any;
    user?: any;
    folder?: any;
    tags?: any[];
    attachments?: any[];
};
export interface IRecordRepository {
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
        records: RecordEntryWithDetails[];
        total: number;
    }>;
    findById(id: string, companyId: string): Promise<RecordEntryWithDetails | null>;
    create(data: {
        title: string;
        formId: string;
        companyId: string;
        userId: string;
        values: any;
        folderId?: string | null;
        tagIds?: string[];
    }): Promise<RecordEntryWithDetails>;
    update(id: string, companyId: string, data: {
        title?: string;
        values?: any;
        folderId?: string | null;
        tagIds?: string[];
    }): Promise<RecordEntryWithDetails>;
    delete(id: string, companyId: string): Promise<void>;
    countByCompany(companyId: string): Promise<number>;
}
export declare const IRECORD_REPOSITORY: unique symbol;
