import { Request, Response } from 'express';
import { AuthService } from '../application/use-cases/auth.service';
import { LoginDto, RegisterDto, ForgotPasswordDto, ResetPasswordDto, RefreshTokenDto } from '../application/dto/auth.dto';
import { UserPayload } from '../../../common/decorators/current-user.decorator';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    login(dto: LoginDto, res: Response): Promise<import("../application/use-cases/auth.service").AuthTokens>;
    register(dto: RegisterDto, res: Response): Promise<import("../application/use-cases/auth.service").AuthTokens>;
    refresh(req: Request, dto: RefreshTokenDto, res: Response): Promise<{
        accessToken: string;
        refreshToken: string;
    }>;
    logout(userId: string, req: Request, res: Response): Promise<{
        message: string;
    }>;
    forgotPassword(dto: ForgotPasswordDto): Promise<{
        message: string;
    }>;
    resetPassword(dto: ResetPasswordDto): Promise<{
        message: string;
    }>;
    getMe(user: UserPayload): Promise<UserPayload>;
}
