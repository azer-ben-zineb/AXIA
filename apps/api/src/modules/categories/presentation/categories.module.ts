import { Module } from '@nestjs/common';
import { CategoriesController } from './categories.controller';
import { CategoriesService } from '../application/use-cases/categories.service';
import { ICATEGORY_REPOSITORY } from '../domain/repositories/category.repository.interface';
import { PrismaCategoryRepository } from '../infrastructure/prisma/prisma-category.repository';

@Module({
  controllers: [CategoriesController],
  providers: [
    CategoriesService,
    {
      provide: ICATEGORY_REPOSITORY,
      useClass: PrismaCategoryRepository,
    },
  ],
  exports: [CategoriesService, ICATEGORY_REPOSITORY],
})
export class CategoriesModule {}
