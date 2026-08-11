import { PrismaService } from '../../../../prisma/prisma.service';
import { IUserRepository } from '../../domain/repositories/user.repository.interface';
import { UserEntity } from '../../../auth/domain/entities/user.entity';
export declare class PrismaUserRepository implements IUserRepository {
    private readonly prisma;
    constructor(prisma: PrismaService);
    private mapToDomain;
    findAll(params: {
        companyId?: string | null;
        page: number;
        limit: number;
        search?: string;
    }): Promise<{
        users: UserEntity[];
        total: number;
    }>;
    findById(id: string, companyId?: string | null): Promise<UserEntity | null>;
    create(data: Partial<UserEntity>): Promise<UserEntity>;
    update(id: string, data: Partial<UserEntity>): Promise<UserEntity>;
    softDelete(id: string): Promise<void>;
    hardDelete(id: string): Promise<void>;
    countByCompany(companyId: string): Promise<number>;
}
