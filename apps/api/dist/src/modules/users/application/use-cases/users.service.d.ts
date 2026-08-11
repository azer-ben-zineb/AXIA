import type { IUserRepository } from '../../domain/repositories/user.repository.interface';
import type { CreateUserInput, UpdateUserInput } from "@axiavault/shared";
export declare class UsersService {
    private readonly userRepository;
    constructor(userRepository: IUserRepository);
    findAll(params: {
        companyId?: string | null;
        page: number;
        limit: number;
        search?: string;
    }): Promise<{
        users: Omit<import("../../../auth/domain/entities/user.entity").UserEntity, "isActive" | "password" | "twoFactorSecret" | "isSuperAdmin" | "isAdmin" | "toJSON">[];
        meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    findOne(id: string, companyId?: string | null): Promise<Omit<import("../../../auth/domain/entities/user.entity").UserEntity, "isActive" | "password" | "twoFactorSecret" | "isSuperAdmin" | "isAdmin" | "toJSON">>;
    create(dto: CreateUserInput & {
        companyId: string;
    }): Promise<Omit<import("../../../auth/domain/entities/user.entity").UserEntity, "isActive" | "password" | "twoFactorSecret" | "isSuperAdmin" | "isAdmin" | "toJSON">>;
    update(id: string, dto: UpdateUserInput, companyId?: string | null): Promise<Omit<import("../../../auth/domain/entities/user.entity").UserEntity, "isActive" | "password" | "twoFactorSecret" | "isSuperAdmin" | "isAdmin" | "toJSON">>;
    remove(id: string, currentUser: any): Promise<{
        message: string;
    }>;
}
