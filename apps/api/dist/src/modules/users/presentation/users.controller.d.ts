import { UsersService } from '../application/use-cases/users.service';
import type { UserPayload } from '../../../common/decorators/current-user.decorator';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    findAll(user: UserPayload, page?: number, limit?: number, search?: string): Promise<{
        users: Omit<import("../../auth/domain/entities/user.entity").UserEntity, "isActive" | "password" | "twoFactorSecret" | "isSuperAdmin" | "isAdmin" | "toJSON">[];
        meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    findOne(id: string, user: UserPayload): Promise<Omit<import("../../auth/domain/entities/user.entity").UserEntity, "isActive" | "password" | "twoFactorSecret" | "isSuperAdmin" | "isAdmin" | "toJSON">>;
    create(dto: any, user: UserPayload): Promise<Omit<import("../../auth/domain/entities/user.entity").UserEntity, "isActive" | "password" | "twoFactorSecret" | "isSuperAdmin" | "isAdmin" | "toJSON">>;
    update(id: string, dto: any, user: UserPayload): Promise<Omit<import("../../auth/domain/entities/user.entity").UserEntity, "isActive" | "password" | "twoFactorSecret" | "isSuperAdmin" | "isAdmin" | "toJSON">>;
    remove(id: string, user: UserPayload): Promise<{
        message: string;
    }>;
}
