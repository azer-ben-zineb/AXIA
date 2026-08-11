import { UserEntity } from '../entities/user.entity';
export interface IAuthRepository {
    findByEmail(email: string): Promise<UserEntity | null>;
    findById(id: string): Promise<UserEntity | null>;
    createUser(userData: Partial<UserEntity>): Promise<UserEntity>;
    createCompanyWithAdmin(data: {
        companyName: string;
        userName: string;
        email: string;
        passwordHash: string;
        phone?: string;
    }): Promise<{
        user: UserEntity;
        companyId: string;
    }>;
    saveRefreshToken(userId: string, token: string, expiresAt: Date): Promise<void>;
    findRefreshToken(token: string): Promise<{
        userId: string;
        revoked: boolean;
        expiresAt: Date;
    } | null>;
    revokeRefreshToken(token: string): Promise<void>;
    updateUserPassword(userId: string, passwordHash: string): Promise<void>;
}
export declare const IAUTH_REPOSITORY: unique symbol;
