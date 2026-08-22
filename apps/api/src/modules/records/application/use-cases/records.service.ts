import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import {
  IRECORD_REPOSITORY,
} from '../../domain/repositories/record.repository.interface';
import type { IRecordRepository } from '../../domain/repositories/record.repository.interface';
import { DynamicFormsService } from '../../../dynamic-forms/application/use-cases/dynamic-forms.service';
import { EncryptionService } from '../../../../common/services/encryption.service';
import type { CreateRecordInput, UpdateRecordInput } from '@axiavault/shared';

@Injectable()
export class RecordsService {
  constructor(
    @Inject(IRECORD_REPOSITORY)
    private readonly recordRepository: IRecordRepository,
    private readonly dynamicFormsService: DynamicFormsService,
    private readonly encryptionService: EncryptionService,
  ) {}

  async findAll(params: {
    companyId: string;
    page: number;
    limit: number;
    search?: string;
    categoryId?: string;
    formId?: string;
    folderId?: string;
    tagIds?: string[];
  }) {
    const { records, total } = await this.recordRepository.findAll(params);

    const decryptedRecords = records.map((r: any) => ({
      ...r,
      values: this.encryptionService.decryptRecordValues(r.values),
    }));

    return {
      records: decryptedRecords,
      meta: {
        total,
        page: params.page,
        limit: params.limit,
        totalPages: Math.ceil(total / params.limit),
      },
    };
  }

  async findOne(id: string, companyId: string) {
    const record = await this.recordRepository.findById(id, companyId);
    if (!record) {
      throw new NotFoundException('Record entry not found');
    }
    return {
      ...record,
      values: this.encryptionService.decryptRecordValues(record.values as any),
    };
  }

  async create(dto: CreateRecordInput & { companyId: string; userId: string }) {
    // 1. Fetch form definition
    const form = await this.dynamicFormsService.findOne(dto.formId, dto.companyId);

    // 2. Validate submitted values against form definition using dynamic Zod engine
    const validatedValues = this.dynamicFormsService.validateSubmission(
      form.fields,
      dto.values,
    );

    // 3. Encrypt sensitive values using AES-256-GCM before saving to database
    const encryptedValues = this.encryptionService.encryptRecordValues(validatedValues);

    // 4. Persist encrypted record
    const created = await this.recordRepository.create({
      title: dto.title,
      formId: dto.formId,
      companyId: dto.companyId,
      userId: dto.userId,
      values: encryptedValues,
      folderId: dto.folderId,
      tagIds: dto.tagIds,
    });

    return {
      ...created,
      values: validatedValues,
    };
  }

  async update(id: string, companyId: string, dto: UpdateRecordInput) {
    const existing = await this.findOne(id, companyId);

    let validatedValues = existing.values;
    if (dto.values) {
      const form = await this.dynamicFormsService.findOne(existing.formId, companyId);
      const existingObj = (existing.values && typeof existing.values === 'object') ? existing.values : {};
      validatedValues = this.dynamicFormsService.validateSubmission(
        form.fields,
        { ...existingObj, ...dto.values },
      ) as any;
    }

    const encryptedValues = this.encryptionService.encryptRecordValues(validatedValues);

    const updated = await this.recordRepository.update(id, companyId, {
      title: dto.title,
      values: encryptedValues,
      folderId: dto.folderId,
      tagIds: dto.tagIds,
    });

    return {
      ...updated,
      values: validatedValues,
    };
  }

  async remove(id: string, companyId: string) {
    await this.findOne(id, companyId);
    await this.recordRepository.delete(id, companyId);
    return { message: 'Record deleted successfully' };
  }

  async exportRecords(companyId: string, format: 'json' | 'csv' = 'json') {
    const { records } = await this.recordRepository.findAll({
      companyId,
      page: 1,
      limit: 1000,
    });

    if (format === 'csv') {
      const headers = ['ID', 'Titre', 'Formulaire', 'Catégorie', 'Dossier', 'Date de création'];
      const rows = records.map((r) => [
        r.id,
        `"${r.title.replace(/"/g, '""')}"`,
        `"${(r.form?.name || '').replace(/"/g, '""')}"`,
        `"${(r.form?.category?.name || '').replace(/"/g, '""')}"`,
        `"${(r.folder?.name || '').replace(/"/g, '""')}"`,
        r.createdAt.toISOString(),
      ]);
      return [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
    }

    return records.map((r) => ({
      id: r.id,
      title: r.title,
      formName: r.form?.name,
      categoryName: r.form?.category?.name,
      folderName: r.folder?.name,
      values: r.values,
      createdAt: r.createdAt,
    }));
  }

  async importRecords(companyId: string, userId: string, items: Array<{ title: string; formId: string; values: any }>) {
    const imported: any[] = [];
    for (const item of items) {
      if (item.title && item.formId) {
        const record = await this.create({
          title: item.title,
          formId: item.formId,
          values: item.values || {},
          companyId,
          userId,
        });
        imported.push(record);
      }
    }
    return { importedCount: imported.length, imported };
  }
}
