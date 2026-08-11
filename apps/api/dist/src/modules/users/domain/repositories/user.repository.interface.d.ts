import { UserEntity } from '../../../auth/domain/entities/user.entity';
export interface IUserRepository {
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
export declare const IUSER_REPOSITORY: unique symbol;
