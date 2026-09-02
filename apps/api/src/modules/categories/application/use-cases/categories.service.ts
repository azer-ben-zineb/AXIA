import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import {
  ICATEGORY_REPOSITORY,
} from '../../domain/repositories/category.repository.interface';
import type { ICategoryRepository } from '../../domain/repositories/category.repository.interface';
import type { CreateCategoryInput, UpdateCategoryInput } from '@azerdatavolt/shared';

@Injectable()
export class CategoriesService {
  constructor(
    @Inject(ICATEGORY_REPOSITORY)
    private readonly categoryRepository: ICategoryRepository,
  ) {}

  async findAll(companyId: string) {
    return this.categoryRepository.findAll(companyId);
  }

  async findOne(id: string, companyId: string) {
    const category = await this.categoryRepository.findById(id, companyId);
    if (!category) {
      throw new NotFoundException('Category not found');
    }
    return category;
  }

  async create(dto: CreateCategoryInput & { companyId: string }) {
    return this.categoryRepository.create(dto as any);
  }

  async update(id: string, companyId: string, dto: UpdateCategoryInput) {
    await this.findOne(id, companyId);
    return this.categoryRepository.update(id, companyId, dto);
  }

  async remove(id: string, companyId: string) {
    await this.findOne(id, companyId);
    await this.categoryRepository.delete(id, companyId);
    return { message: 'Category deleted successfully' };
  }
}
