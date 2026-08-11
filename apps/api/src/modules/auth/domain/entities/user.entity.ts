import { Role, Status } from '@axiavault/shared';

export class UserEntity {
  constructor(
    public readonly id: string,
    public readonly name: string,
    public readonly email: string,
    public readonly password: string,
    public readonly role: Role,
    public readonly status: Status,
    public readonly companyId: string | null,
    public readonly phone?: string | null,
    public readonly avatar?: string | null,
    public readonly twoFactorEnabled: boolean = false,
    public readonly twoFactorSecret?: string | null,
    public readonly createdAt?: Date,
    public readonly updatedAt?: Date,
  ) {}

  public isSuperAdmin(): boolean {
    return this.role === Role.SUPER_ADMIN;
  }

  public isAdmin(): boolean {
    return this.role === Role.ADMIN || this.isSuperAdmin();
  }

  public isActive(): boolean {
    return this.status === Status.ACTIVE;
  }

  public toJSON() {
    const { password, twoFactorSecret, ...safeUser } = this;
    return safeUser;
  }
}
