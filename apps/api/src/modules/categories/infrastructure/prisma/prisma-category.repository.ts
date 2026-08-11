import { Injectable } from '@nestjs/common';
import { Category } from '@prisma/client';
import { PrismaService } from '../../../../prisma/prisma.service';
import { ICategoryRepository } from '../../domain/repositories/category.repository.interface';

@Injectable()
export class PrismaCategoryRepository implements ICategoryRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(companyId: string): Promise<Category[]> {
    return this.prisma.category.findMany({
      where: { companyId },
      include: {
        children: true,
        _count: { select: { dynamicForms: true } },
      },
      orderBy: { name: 'asc' },
    });
  }

  async findById(id: string, companyId: string): Promise<Category | null> {
    return this.prisma.category.findFirst({
      where: { id, companyId },
      include: {
        children: true,
        parent: true,
        dynamicForms: true,
      },
    });
  }

  async create(data: {
    name: string;
    icon?: string;
    color?: string;
    description?: string;
    companyId: string;
    parentId?: string | null;
  }): Promise<Category> {
    return this.prisma.category.create({ data });
  }

  async update(id: string, companyId: string, data: Partial<Category>): Promise<Category> {
    return this.prisma.category.update({
      where: { id, companyId },
      data,
    });
  }

  async delete(id: string, companyId: string): Promise<void> {
    await this.prisma.category.delete({
      where: { id, companyId },
    });
  }
}
