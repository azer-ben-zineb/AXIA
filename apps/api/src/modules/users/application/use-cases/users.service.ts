import {
  Injectable,
  Inject,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import * as argon2 from 'argon2';
import {
  IUSER_REPOSITORY,
} from '../../domain/repositories/user.repository.interface';
import type { IUserRepository } from '../../domain/repositories/user.repository.interface';
import type { CreateUserInput, UpdateUserInput } from '@axiavault/shared';
import { Role } from '@axiavault/shared';

@Injectable()
export class UsersService {
  constructor(
    @Inject(IUSER_REPOSITORY)
    private readonly userRepository: IUserRepository,
  ) {}

  async findAll(params: {
    companyId?: string | null;
    page: number;
    limit: number;
    search?: string;
  }) {
    const { users, total } = await this.userRepository.findAll(params);
    return {
      users: users.map((u) => u.toJSON()),
      meta: {
        total,
        page: params.page,
        limit: params.limit,
        totalPages: Math.ceil(total / params.limit),
      },
    };
  }

  async findOne(id: string, companyId?: string | null) {
    const user = await this.userRepository.findById(id, companyId);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user.toJSON();
  }

  async create(dto: CreateUserInput & { companyId: string }) {
    const passwordHash = await argon2.hash(dto.password, {
      type: argon2.argon2id,
      memoryCost: 65536,
      timeCost: 3,
      parallelism: 4,
    });

    const user = await this.userRepository.create({
      name: dto.name,
      email: dto.email,
      password: passwordHash,
      role: dto.role as Role,
      companyId: dto.companyId,
      phone: dto.phone,
    });

    return user.toJSON();
  }

  async update(id: string, dto: UpdateUserInput, companyId?: string | null) {
    await this.findOne(id, companyId);

    const user = await this.userRepository.update(id, {
      name: dto.name,
      email: dto.email,
      role: dto.role as Role,
      status: dto.status as any,
      phone: dto.phone,
    });

    return user.toJSON();
  }

  async remove(id: string, currentUser: any) {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (currentUser.role === Role.SUPER_ADMIN) {
      await this.userRepository.hardDelete(id);
    } else {
      if (user.companyId !== currentUser.companyId) {
        throw new ForbiddenException('Cannot delete user from another company');
      }
      await this.userRepository.softDelete(id);
    }

    return { message: 'User deleted successfully' };
  }
}
