import { PrismaService } from '../../../../prisma/prisma.service';
import { IRecordRepository, RecordEntryWithDetails } from '../../domain/repositories/record.repository.interface';
export declare class PrismaRecordRepository implements IRecordRepository {
    private readonly prisma;
    constructor(prisma: PrismaService);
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
