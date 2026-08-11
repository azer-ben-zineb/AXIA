import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import type { IAuthRepository } from '../../domain/repositories/auth.repository.interface';
import { RedisService } from '../../../../redis/redis.service';
import { LoginDto, RegisterDto, ForgotPasswordDto, ResetPasswordDto } from '../dto/auth.dto';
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
export declare class AuthService {
    private readonly authRepository;
    private readonly jwtService;
    private readonly redisService;
    private readonly configService;
    constructor(authRepository: IAuthRepository, jwtService: JwtService, redisService: RedisService, configService: ConfigService);
    hashPassword(password: string): Promise<string>;
    verifyPassword(hash: string, plain: string): Promise<boolean>;
    private generateTokens;
    login(dto: LoginDto): Promise<AuthTokens>;
    register(dto: RegisterDto): Promise<AuthTokens>;
    refreshToken(refreshToken: string): Promise<{
        accessToken: string;
        refreshToken: string;
    }>;
    logout(userId: string, accessToken?: string, refreshToken?: string): Promise<void>;
    forgotPassword(dto: ForgotPasswordDto): Promise<{
        message: string;
    }>;
    resetPassword(dto: ResetPasswordDto): Promise<{
        message: string;
    }>;
}
