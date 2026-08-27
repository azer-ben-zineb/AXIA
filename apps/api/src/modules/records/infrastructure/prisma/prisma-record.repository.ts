import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../prisma/prisma.service';
import {
  IRecordRepository,
  RecordEntryWithDetails,
} from '../../domain/repositories/record.repository.interface';

@Injectable()
export class PrismaRecordRepository implements IRecordRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(params: {
    companyId: string;
    page: number;
    limit: number;
    search?: string;
    categoryId?: string;
    formId?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }): Promise<{ records: RecordEntryWithDetails[]; total: number }> {
    const { companyId, page, limit, search, categoryId, formId, sortBy, sortOrder } = params;
    const skip = (page - 1) * limit;

    const where: any = { companyId };

    if (formId) {
      where.formId = formId;
    }
    if (categoryId) {
      where.form = { categoryId };
    }
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { values: { path: [], string_contains: search } },
      ];
    }

    const orderBy: any = {};
    const sortField = sortBy || 'createdAt';
    orderBy[sortField] = sortOrder === 'asc' ? 'asc' : 'desc';

    const [records, total] = await Promise.all([
      this.prisma.recordEntry.findMany({
        where,
        skip,
        take: limit,
        include: {
          form: { include: { fields: true, category: true } },
          user: { select: { id: true, name: true, email: true } },
          attachments: true,
        },
        orderBy,
      }),
      this.prisma.recordEntry.count({ where }),
    ]);

    return { records, total };
  }

  async findById(id: string, companyId: string): Promise<RecordEntryWithDetails | null> {
    return this.prisma.recordEntry.findFirst({
      where: { id, companyId },
      include: {
        form: { include: { fields: true, category: true } },
        user: { select: { id: true, name: true, email: true } },
        attachments: true,
      },
    });
  }

  async create(data: {
    title: string;
    formId: string;
    companyId: string;
    userId: string;
    values: any;
  }): Promise<RecordEntryWithDetails> {
    const record = await this.prisma.recordEntry.create({
      data: {
        title: data.title,
        formId: data.formId,
        companyId: data.companyId,
        userId: data.userId,
        values: data.values,
      },
    });

    return this.findById(record.id, data.companyId) as Promise<RecordEntryWithDetails>;
  }

  async update(
    id: string,
    companyId: string,
    data: {
      title?: string;
      values?: any;
    },
  ): Promise<RecordEntryWithDetails> {
    await this.prisma.recordEntry.update({
      where: { id, companyId },
      data: {
        title: data.title,
        values: data.values,
      },
    });

    return this.findById(id, companyId) as Promise<RecordEntryWithDetails>;
  }

  async delete(id: string, companyId: string): Promise<void> {
    await this.prisma.recordEntry.delete({
      where: { id, companyId },
    });
  }

  async countByCompany(companyId: string): Promise<number> {
    return this.prisma.recordEntry.count({
      where: { companyId },
    });
  }
}
