import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../prisma/prisma.service';
import {
  IDynamicFormRepository,
  DynamicFormWithFields,
} from '../../domain/repositories/dynamic-form.repository.interface';

@Injectable()
export class PrismaDynamicFormRepository implements IDynamicFormRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(companyId: string, categoryId?: string): Promise<DynamicFormWithFields[]> {
    const where: any = { companyId };
    if (categoryId) {
      where.categoryId = categoryId;
    }
    return this.prisma.dynamicForm.findMany({
      where,
      include: {
        fields: { orderBy: { order: 'asc' } },
        category: true,
        _count: { select: { recordEntries: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(id: string, companyId: string): Promise<DynamicFormWithFields | null> {
    return this.prisma.dynamicForm.findFirst({
      where: { id, companyId },
      include: {
        fields: { orderBy: { order: 'asc' } },
        category: true,
      },
    });
  }

  async create(data: {
    name: string;
    description?: string;
    categoryId: string;
    companyId: string;
    fields: Array<any>;
  }): Promise<DynamicFormWithFields> {
    return this.prisma.dynamicForm.create({
      data: {
        name: data.name,
        description: data.description,
        categoryId: data.categoryId,
        companyId: data.companyId,
        fields: {
          create: data.fields.map((f, idx) => ({
            label: f.label,
            type: f.type,
            required: f.required ?? false,
            order: f.order ?? idx,
            placeholder: f.placeholder,
            defaultValue: f.defaultValue,
            options: f.options,
            validations: f.validations,
          })),
        },
      },
      include: {
        fields: { orderBy: { order: 'asc' } },
        category: true,
      },
    });
  }

  async update(
    id: string,
    companyId: string,
    data: {
      name?: string;
      description?: string;
      categoryId?: string;
      status?: any;
      fields?: Array<any>;
    },
  ): Promise<DynamicFormWithFields> {
    return this.prisma.$transaction(async (tx) => {
      // 1. Update form metadata
      const form = await tx.dynamicForm.update({
        where: { id, companyId },
        data: {
          name: data.name,
          description: data.description,
          categoryId: data.categoryId,
          status: data.status,
          version: { increment: 1 },
        },
      });

      // 2. Replace fields if provided
      if (data.fields) {
        await tx.formField.deleteMany({ where: { formId: id } });
        await tx.formField.createMany({
          data: data.fields.map((f, idx) => ({
            formId: id,
            label: f.label,
            type: f.type,
            required: f.required ?? false,
            order: f.order ?? idx,
            placeholder: f.placeholder,
            defaultValue: f.defaultValue,
            options: f.options,
            validations: f.validations,
          })),
        });
      }

      return tx.dynamicForm.findUnique({
        where: { id },
        include: {
          fields: { orderBy: { order: 'asc' } },
          category: true,
        },
      }) as Promise<DynamicFormWithFields>;
    });
  }

  async delete(id: string, companyId: string): Promise<void> {
    await this.prisma.dynamicForm.delete({
      where: { id, companyId },
    });
  }
}
