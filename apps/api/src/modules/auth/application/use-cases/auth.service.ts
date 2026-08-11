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
import {
  LoginDto,
  RegisterDto,
  ForgotPasswordDto,
  ResetPasswordDto,
} from '../dto/auth.dto';
import { UserEntity } from '../../domain/entities/user.entity';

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
      secret: this.configService.get<string>(
        'JWT_ACCESS_SECRET',
        'default-access-secret-32-chars-long',
      ),
      expiresIn: 900, // 15 minutes in seconds
    });

    const refreshToken = this.jwtService.sign(
      { sub: user.id, jti: uuidv4() },
      {
        secret: this.configService.get<string>(
          'JWT_REFRESH_SECRET',
          'default-refresh-secret-32-chars-long',
        ),
        expiresIn: 604800, // 7 days in seconds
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
    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    if (!user.isActive()) {
      throw new UnauthorizedException('Account is inactive or suspended');
    }

    const isValidPassword = await this.verifyPassword(
      user.password,
      dto.password,
    );
    if (!isValidPassword) {
      throw new UnauthorizedException('Invalid email or password');
    }

    return this.generateTokens(user);
  }

  async register(dto: RegisterDto): Promise<AuthTokens> {
    if (dto.password !== dto.confirmPassword) {
      throw new BadRequestException('Passwords do not match');
    }

    const existingUser = await this.authRepository.findByEmail(dto.email);
    if (existingUser) {
      throw new BadRequestException('Email already registered');
    }

    const passwordHash = await this.hashPassword(dto.password);

    const { user } = await this.authRepository.createCompanyWithAdmin({
      companyName: dto.companyName,
      userName: dto.name,
      email: dto.email,
      passwordHash,
      phone: dto.phone,
    });

    return this.generateTokens(user);
  }

  async refreshToken(refreshToken: string): Promise<{ accessToken: string; refreshToken: string }> {
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: this.configService.get<string>(
          'JWT_REFRESH_SECRET',
          'default-refresh-secret-32-chars-long',
        ),
      });

      const storedToken = await this.authRepository.findRefreshToken(refreshToken);
      if (!storedToken || storedToken.revoked || storedToken.expiresAt < new Date()) {
        throw new UnauthorizedException('Invalid or expired refresh token');
      }

      const user = await this.authRepository.findById(payload.sub);
      if (!user || !user.isActive()) {
        throw new UnauthorizedException('User not found or inactive');
      }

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
        if (decoded && decoded.jti && decoded.exp) {
          const ttl = Math.max(0, decoded.exp - Math.floor(Date.now() / 1000));
          if (ttl > 0) {
            await this.redisService.blacklistJwt(decoded.jti, ttl);
          }
        }
      } catch {
        // Ignore decode error
      }
    }
  }

  async forgotPassword(dto: ForgotPasswordDto): Promise<{ message: string }> {
    const user = await this.authRepository.findByEmail(dto.email);
    const genericResponse = {
      message:
        'If an account exists with that email, a password reset token has been generated.',
    };

    if (!user) return genericResponse;

    const otp = uuidv4();
    await this.redisService.setOtp(user.email, otp, 900);

    console.log(`[MOCK EMAIL] Password reset for ${user.email}: Token = ${otp}`);

    return genericResponse;
  }

  async resetPassword(dto: ResetPasswordDto): Promise<{ message: string }> {
    if (dto.password !== dto.confirmPassword) {
      throw new BadRequestException('Passwords do not match');
    }

    const passwordHash = await this.hashPassword(dto.password);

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

    if (!matchedEmail) {
      throw new BadRequestException('Invalid or expired reset token');
    }

    const user = await this.authRepository.findByEmail(matchedEmail);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    await this.authRepository.updateUserPassword(user.id, passwordHash);
    await this.redisService.deleteOtp(matchedEmail);

    return { message: 'Password reset successfully' };
  }
}
