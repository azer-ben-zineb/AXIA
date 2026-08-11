import { Module } from '@nestjs/common';
import { DynamicFormsController } from './dynamic-forms.controller';
import { DynamicFormsService } from '../application/use-cases/dynamic-forms.service';
import { IDYNAMIC_FORM_REPOSITORY } from '../domain/repositories/dynamic-form.repository.interface';
import { PrismaDynamicFormRepository } from '../infrastructure/prisma/prisma-dynamic-form.repository';

@Module({
  controllers: [DynamicFormsController],
  providers: [
    DynamicFormsService,
    {
      provide: IDYNAMIC_FORM_REPOSITORY,
      useClass: PrismaDynamicFormRepository,
    },
  ],
  exports: [DynamicFormsService, IDYNAMIC_FORM_REPOSITORY],
})
export class DynamicFormsModule {}
