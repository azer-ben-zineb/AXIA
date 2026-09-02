import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../prisma/prisma.service';
import { IUserRepository } from '../../domain/repositories/user.repository.interface';
import { UserEntity } from '../../../auth/domain/entities/user.entity';
import { Role, Status } from '@azerdatavolt/shared';

@Injectable()
export class PrismaUserRepository implements IUserRepository {
  constructor(private readonly prisma: PrismaService) {}

  private mapToDomain(user: any): UserEntity {
    return new UserEntity(
      user.id,
      user.name,
      user.email,
      user.password,
      user.role as Role,
      user.status as Status,
      user.companyId,
      user.phone,
      user.avatar,
      user.twoFactorEnabled,
      user.twoFactorSecret,
      user.createdAt,
      user.updatedAt,
    );
  }

  async findAll(params: {
    companyId?: string | null;
    page: number;
    limit: number;
    search?: string;
  }): Promise<{ users: UserEntity[]; total: number }> {
    const { companyId, page, limit, search } = params;
    const skip = (page - 1) * limit;

    const where: any = { deletedAt: null };
    if (companyId) {
      where.companyId = companyId;
    }
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.user.count({ where }),
    ]);

    return {
      users: users.map((u) => this.mapToDomain(u)),
      total,
    };
  }

  async findById(id: string, companyId?: string | null): Promise<UserEntity | null> {
    const where: any = { id, deletedAt: null };
    if (companyId) {
      where.companyId = companyId;
    }
    const user = await this.prisma.user.findFirst({ where });
    return user ? this.mapToDomain(user) : null;
  }

  async create(data: Partial<UserEntity>): Promise<UserEntity> {
    const user = await this.prisma.user.create({
      data: {
        name: data.name!,
        email: data.email!.toLowerCase(),
        password: data.password!,
        role: data.role || Role.USER,
        companyId: data.companyId,
        phone: data.phone,
      },
    });
    return this.mapToDomain(user);
  }

  async update(id: string, data: Partial<UserEntity>): Promise<UserEntity> {
    const updateData: any = {};
    if (data.name) updateData.name = data.name;
    if (data.email) updateData.email = data.email.toLowerCase();
    if (data.role) updateData.role = data.role;
    if (data.status) updateData.status = data.status;
    if (data.password) updateData.password = data.password;
    if (data.phone !== undefined) updateData.phone = data.phone;
    if (data.avatar !== undefined) updateData.avatar = data.avatar;

    const user = await this.prisma.user.update({
      where: { id },
      data: updateData,
    });
    return this.mapToDomain(user);
  }

  async softDelete(id: string): Promise<void> {
    await this.prisma.user.update({
      where: { id },
      data: { status: Status.DELETED, deletedAt: new Date() },
    });
  }

  async hardDelete(id: string): Promise<void> {
    await this.prisma.user.delete({ where: { id } });
  }

  async countByCompany(companyId: string): Promise<number> {
    return this.prisma.user.count({
      where: { companyId, deletedAt: null },
    });
  }
}
