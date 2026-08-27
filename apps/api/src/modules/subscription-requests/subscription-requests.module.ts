import { Module } from '@nestjs/common';
import { SubscriptionRequestsService } from './subscription-requests.service';
import { SubscriptionRequestsController } from './subscription-requests.controller';

@Module({
  controllers: [SubscriptionRequestsController],
  providers: [SubscriptionRequestsService],
  exports: [SubscriptionRequestsService],
})
export class SubscriptionRequestsModule {}
