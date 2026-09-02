import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../prisma/prisma.service';
import { IAuthRepository } from '../../domain/repositories/auth.repository.interface';
import { UserEntity } from '../../domain/entities/user.entity';
import { Role, Status } from '@azerdatavolt/shared';

@Injectable()
export class PrismaAuthRepository implements IAuthRepository {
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

  async findByEmail(email: string): Promise<UserEntity | null> {
    const user = await this.prisma.user.findFirst({
      where: { email: email.toLowerCase(), deletedAt: null },
    });
    return user ? this.mapToDomain(user) : null;
  }

  async findById(id: string): Promise<UserEntity | null> {
    const user = await this.prisma.user.findFirst({
      where: { id, deletedAt: null },
    });
    return user ? this.mapToDomain(user) : null;
  }

  async createUser(userData: Partial<UserEntity>): Promise<UserEntity> {
    const user = await this.prisma.user.create({
      data: {
        name: userData.name!,
        email: userData.email!.toLowerCase(),
        password: userData.password!,
        role: userData.role || Role.USER,
        companyId: userData.companyId || null,
        phone: userData.phone,
      },
    });
    return this.mapToDomain(user);
  }

  async createCompanyWithAdmin(data: {
    companyName: string;
    userName: string;
    email: string;
    passwordHash: string;
    phone?: string;
  }): Promise<{ user: UserEntity; companyId: string }> {
    return this.prisma.$transaction(async (tx) => {
      // 1. Create company
      const company = await tx.company.create({
        data: {
          name: data.companyName,
          email: data.email.toLowerCase(),
          phone: data.phone,
          status: Status.ACTIVE,
        },
      });

      // 2. Assign Free Subscription plan by default
      const freePlan = await tx.subscriptionPlan.findUnique({
        where: { tier: 'FREE' },
      });

      if (freePlan) {
        await tx.subscription.create({
          data: {
            companyId: company.id,
            planId: freePlan.id,
            status: 'ACTIVE',
          },
        });
      }

      // 3. Create Admin user for this company
      const user = await tx.user.create({
        data: {
          name: data.userName,
          email: data.email.toLowerCase(),
          password: data.passwordHash,
          role: Role.ADMIN,
          status: Status.ACTIVE,
          companyId: company.id,
          phone: data.phone,
        },
      });

      return {
        user: this.mapToDomain(user),
        companyId: company.id,
      };
    });
  }

  async saveRefreshToken(userId: string, token: string, expiresAt: Date): Promise<void> {
    await this.prisma.refreshToken.create({
      data: {
        token,
        userId,
        expiresAt,
      },
    });
  }

  async findRefreshToken(token: string): Promise<{ userId: string; revoked: boolean; expiresAt: Date } | null> {
    const rt = await this.prisma.refreshToken.findUnique({
      where: { token },
    });
    if (!rt) return null;
    return {
      userId: rt.userId,
      revoked: rt.revoked,
      expiresAt: rt.expiresAt,
    };
  }

  async revokeRefreshToken(token: string): Promise<void> {
    await this.prisma.refreshToken.updateMany({
      where: { token },
      data: { revoked: true },
    });
  }

  async updateUserPassword(userId: string, passwordHash: string): Promise<void> {
    await this.prisma.user.update({
      where: { id: userId },
      data: { password: passwordHash },
    });
  }
}
