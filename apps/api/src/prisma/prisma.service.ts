import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(PrismaService.name);

  constructor() {
    super({
      log: [
        { level: 'error', emit: 'stdout' },
        { level: 'warn', emit: 'stdout' },
      ],
    });
  }

  async onModuleInit(): Promise<void> {
    await this.$connect();
    this.logger.log('Prisma connected to database');
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
    this.logger.log('Prisma disconnected from database');
  }

  /**
   * Helper to clean the database in tests.
   * Deletes all records from all tables in the correct order (respecting FK constraints).
   */
  async cleanDatabase(): Promise<void> {
    if (process.env.NODE_ENV !== 'test') {
      throw new Error('cleanDatabase can only be called in test environment');
    }

    const models = Reflect.ownKeys(this).filter(
      (key) => typeof key === 'string' && !key.startsWith('_') && !key.startsWith('$'),
    );

    // Delete in reverse dependency order
    const deleteOrder = [
      'recordTag',
      'attachment',
      'auditLog',
      'notification',
      'payment',
      'subscription',
      'recordEntry',
      'formField',
      'dynamicForm',
      'category',
      'tag',
      'folder',
      'shareLink',
      'webhook',
      'refreshToken',
      'user',
      'company',
      'subscriptionPlan',
    ];

    for (const model of deleteOrder) {
      if ((this as any)[model]) {
        await (this as any)[model].deleteMany();
      }
    }
  }
}
