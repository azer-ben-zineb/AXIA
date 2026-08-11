import { Role, Status } from "@axiavault/shared";
export declare class UserEntity {
    readonly id: string;
    readonly name: string;
    readonly email: string;
    readonly password: string;
    readonly role: Role;
    readonly status: Status;
    readonly companyId: string | null;
    readonly phone?: string | null;
    readonly avatar?: string | null;
    readonly twoFactorEnabled: boolean;
    readonly twoFactorSecret?: string | null;
    readonly createdAt?: Date;
    readonly updatedAt?: Date;
    constructor(id: string, name: string, email: string, password: string, role: Role, status: Status, companyId: string | null, phone?: string | null, avatar?: string | null, twoFactorEnabled?: boolean, twoFactorSecret?: string | null, createdAt?: Date, updatedAt?: Date);
    isSuperAdmin(): boolean;
    isAdmin(): boolean;
    isActive(): boolean;
    toJSON(): Omit<this, "isActive" | "password" | "twoFactorSecret" | "isSuperAdmin" | "isAdmin" | "toJSON">;
}
