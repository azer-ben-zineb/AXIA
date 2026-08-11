import { Module } from '@nestjs/common';
import { RecordsController } from './records.controller';
import { RecordsService } from '../application/use-cases/records.service';
import { IRECORD_REPOSITORY } from '../domain/repositories/record.repository.interface';
import { PrismaRecordRepository } from '../infrastructure/prisma/prisma-record.repository';
import { DynamicFormsModule } from '../../dynamic-forms/presentation/dynamic-forms.module';

@Module({
  imports: [DynamicFormsModule],
  controllers: [RecordsController],
  providers: [
    RecordsService,
    {
      provide: IRECORD_REPOSITORY,
      useClass: PrismaRecordRepository,
    },
  ],
  exports: [RecordsService, IRECORD_REPOSITORY],
})
export class RecordsModule {}
