import { Module } from '@nestjs/common';
import { UsersController } from './users.controller';
import { UsersService } from '../application/use-cases/users.service';
import { IUSER_REPOSITORY } from '../domain/repositories/user.repository.interface';
import { PrismaUserRepository } from '../infrastructure/prisma/prisma-user.repository';

@Module({
  controllers: [UsersController],
  providers: [
    UsersService,
    {
      provide: IUSER_REPOSITORY,
      useClass: PrismaUserRepository,
    },
  ],
  exports: [UsersService, IUSER_REPOSITORY],
})
export class UsersModule {}
