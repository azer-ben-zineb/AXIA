import { Module } from '@nestjs/common';
import { EmployeeRequestsService } from './employee-requests.service';
import { EmployeeRequestsController } from './employee-requests.controller';

@Module({
  controllers: [EmployeeRequestsController],
  providers: [EmployeeRequestsService],
  exports: [EmployeeRequestsService],
})
export class EmployeeRequestsModule {}
