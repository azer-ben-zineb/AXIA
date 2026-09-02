import {
  Injectable,
  Inject,
  UnauthorizedException,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as argon2 from 'argon2';
import { v4 as uuidv4 } from 'uuid';
import {
  IAUTH_REPOSITORY,
} from '../../domain/repositories/auth.repository.interface';
import type { IAuthRepository } from '../../domain/repositories/auth.repository.interface';
import { RedisService } from '../../../../redis/redis.service';
import { PrismaService } from '../../../../prisma/prisma.service';
import {
  LoginDto,
  ActivateAccountDto,
  ForgotPasswordDto,
  ResetPasswordDto,
} from '../dto/auth.dto';
import { UserEntity } from '../../domain/entities/user.entity';
import { Role, Status, AuditAction, EntityType, AuditResult } from '@azerdatavolt/shared';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
    companyId: string | null;
  };
}

@Injectable()
export class AuthService {
  constructor(
    @Inject(IAUTH_REPOSITORY)
    private readonly authRepository: IAuthRepository,
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly redisService: RedisService,
    private readonly configService: ConfigService,
  ) {}

  async hashPassword(password: string): Promise<string> {
    return argon2.hash(password, {
      type: argon2.argon2id,
      memoryCost: 65536,
      timeCost: 3,
      parallelism: 4,
    });
  }

  async verifyPassword(hash: string, plain: string): Promise<boolean> {
    try {
      return await argon2.verify(hash, plain);
    } catch {
      return false;
    }
  }

  private async generateTokens(user: UserEntity): Promise<AuthTokens> {
    const payload = {
      sub: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      companyId: user.companyId,
      jti: uuidv4(),
    };

    const accessToken = this.jwtService.sign(payload, {
      secret: this.configService.get<string>('JWT_ACCESS_SECRET', 'default-access-secret-32-chars-long'),
      expiresIn: 900,
    });

    const refreshToken = this.jwtService.sign(
      { sub: user.id, jti: uuidv4() },
      {
        secret: this.configService.get<string>('JWT_REFRESH_SECRET', 'default-refresh-secret-32-chars-long'),
        expiresIn: 604800,
      },
    );

    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await this.authRepository.saveRefreshToken(user.id, refreshToken, expiresAt);

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        companyId: user.companyId,
      },
    };
  }

  async login(dto: LoginDto): Promise<AuthTokens> {
    const user = await this.authRepository.findByEmail(dto.email);
    if (!user) throw new UnauthorizedException('Identifiants de connexion invalides');
    if (!user.isActive()) throw new UnauthorizedException('Compte inactif ou suspendu');

    // If company user, check company status
    if (user.companyId) {
      const company = await this.prisma.company.findUnique({ where: { id: user.companyId } });
      if (company && company.status !== Status.ACTIVE) {
        throw new UnauthorizedException('L\'entreprise associée à ce compte est inactive ou en attente d\'approbation.');
      }
    }

    const isValid = await this.verifyPassword(user.password, dto.password);
    if (!isValid) throw new UnauthorizedException('Identifiants de connexion invalides');

    // Audit log
    await this.prisma.auditLog.create({
      data: {
        action: AuditAction.LOGIN,
        entity: EntityType.USER,
        entityId: user.id,
        userId: user.id,
        companyId: user.companyId,
        result: AuditResult.SUCCESS,
      },
    });

    return this.generateTokens(user);
  }

  async validateActivationToken(token: string): Promise<{
    email: string;
    name: string;
    role: string;
    companyName?: string;
  }> {
    const record = await this.prisma.activationToken.findUnique({
      where: { token },
    });

    if (!record) {
      throw new BadRequestException('Lien d\'activation introuvable ou invalide.');
    }

    if (record.usedAt) {
      throw new BadRequestException('Ce lien d\'activation a déjà été utilisé.');
    }

    if (record.expiresAt < new Date()) {
      throw new BadRequestException('Ce lien d\'activation a expiré (durée de validité : 1 heure). Veuillez demander un nouveau lien.');
    }

    let companyName: string | undefined;
    if (record.companyId) {
      const company = await this.prisma.company.findUnique({ where: { id: record.companyId } });
      companyName = company?.name;
    }

    return {
      email: record.email,
      name: record.name,
      role: record.role,
      companyName,
    };
  }

  async activateAccount(dto: ActivateAccountDto): Promise<{ message: string }> {
    if (dto.password !== dto.confirmPassword) {
      throw new BadRequestException('Les mots de passe ne correspondent pas');
    }

    const tokenRecord = await this.prisma.activationToken.findUnique({
      where: { token: dto.token },
    });

    if (!tokenRecord || tokenRecord.usedAt || tokenRecord.expiresAt < new Date()) {
      throw new BadRequestException('Lien d\'activation invalide ou expiré (durée de 1 heure).');
    }

    const passwordHash = await this.hashPassword(dto.password);

    await this.prisma.$transaction(async (tx) => {
      // 1. Check if user already exists
      let user = await tx.user.findFirst({
        where: { email: tokenRecord.email.toLowerCase(), deletedAt: null },
      });

      if (user) {
        // Update user
        user = await tx.user.update({
          where: { id: user.id },
          data: {
            password: passwordHash,
            status: Status.ACTIVE,
            name: tokenRecord.name || user.name,
            role: tokenRecord.role || user.role,
          },
        });
      } else {
        // Create user
        user = await tx.user.create({
          data: {
            name: tokenRecord.name,
            email: tokenRecord.email.toLowerCase(),
            password: passwordHash,
            role: tokenRecord.role,
            status: Status.ACTIVE,
            companyId: tokenRecord.companyId,
          },
        });
      }

      // 2. If company attached, ensure company is ACTIVE
      if (tokenRecord.companyId) {
        await tx.company.update({
          where: { id: tokenRecord.companyId },
          data: { status: Status.ACTIVE },
        });
      }

      // 3. Mark token as used
      await tx.activationToken.update({
        where: { id: tokenRecord.id },
        data: { usedAt: new Date() },
      });

      // 4. Audit Log
      await tx.auditLog.create({
        data: {
          action: AuditAction.ACTIVATION,
          entity: EntityType.USER,
          entityId: user.id,
          userId: user.id,
          companyId: user.companyId,
          result: AuditResult.SUCCESS,
        },
      });
    });

    return {
      message: 'Votre compte a été activé avec succès. Vous pouvez maintenant vous connecter.',
    };
  }

  async refreshToken(refreshToken: string): Promise<{ accessToken: string; refreshToken: string }> {
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: this.configService.get<string>('JWT_REFRESH_SECRET', 'default-refresh-secret-32-chars-long'),
      });

      const stored = await this.authRepository.findRefreshToken(refreshToken);
      if (!stored || stored.revoked || stored.expiresAt < new Date()) {
        throw new UnauthorizedException('Invalid or expired refresh token');
      }

      const user = await this.authRepository.findById(payload.sub);
      if (!user || !user.isActive()) throw new UnauthorizedException('User not found or inactive');

      await this.authRepository.revokeRefreshToken(refreshToken);

      const newTokens = await this.generateTokens(user);
      return {
        accessToken: newTokens.accessToken,
        refreshToken: newTokens.refreshToken,
      };
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async logout(userId: string, accessToken?: string, refreshToken?: string): Promise<void> {
    if (refreshToken) {
      await this.authRepository.revokeRefreshToken(refreshToken);
    }

    if (accessToken) {
      try {
        const decoded: any = this.jwtService.decode(accessToken);
        if (decoded?.jti && decoded?.exp) {
          const ttl = Math.max(0, decoded.exp - Math.floor(Date.now() / 1000));
          if (ttl > 0) {
            await this.redisService.blacklistJwt(decoded.jti, ttl);
          }
        }
      } catch {
        // token already expired or malformed — nothing to blacklist
      }
    }
  }

  async forgotPassword(dto: ForgotPasswordDto): Promise<{ message: string }> {
    const genericResponse = {
      message: 'Si un compte existe avec cet email, un lien de réinitialisation a été envoyé.',
    };

    const user = await this.authRepository.findByEmail(dto.email);
    if (!user) return genericResponse;

    const otp = uuidv4();
    await this.redisService.setOtp(user.email, otp, 900);

    console.log(`[EMAIL SIMULATION] Password reset OTP for ${user.email}: ${otp}`);

    return genericResponse;
  }

  async resetPassword(dto: ResetPasswordDto): Promise<{ message: string }> {
    if (dto.password !== dto.confirmPassword) {
      throw new BadRequestException('Les mots de passe ne correspondent pas');
    }

    const redis = this.redisService.getClient();
    const keys = await redis.keys('otp:*');
    let matchedEmail: string | null = null;

    for (const key of keys) {
      const val = await redis.get(key);
      if (val === dto.token) {
        matchedEmail = key.replace('otp:', '');
        break;
      }
    }

    if (!matchedEmail) throw new BadRequestException('Jeton de réinitialisation invalide ou expiré');

    const user = await this.authRepository.findByEmail(matchedEmail);
    if (!user) throw new NotFoundException('Utilisateur introuvable');

    const passwordHash = await this.hashPassword(dto.password);
    await this.authRepository.updateUserPassword(user.id, passwordHash);
    await this.redisService.deleteOtp(matchedEmail);

    return { message: 'Mot de passe réinitialisé avec succès' };
  }
}
