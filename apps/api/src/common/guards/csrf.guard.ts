import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ForbiddenException,
} from '@nestjs/common';
import { Request } from 'express';

@Injectable()
export class CsrfGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const method = request.method.toUpperCase();

    // Safe HTTP methods do not require CSRF protection
    if (['GET', 'HEAD', 'OPTIONS'].includes(method)) {
      return true;
    }

    // Exempt public auth endpoints that do not rely on existing session cookies for CSRF
    const url = request.url;
    if (
      url.includes('/api/auth/login') ||
      url.includes('/api/auth/register') ||
      url.includes('/api/auth/forgot-password') ||
      url.includes('/api/auth/reset-password')
    ) {
      return true;
    }

    // Verify double-submit cookie or custom header pattern
    const csrfHeader = request.headers['x-csrf-token'] || request.headers['x-requested-with'];
    const csrfCookie = request.cookies?.['csrf_token'];

    // If request contains Bearer token in Authorization header, standard SPA API authorization applies
    const authHeader = request.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      return true;
    }

    // For cookie-authenticated mutating requests (e.g., refresh token with httpOnly cookie), validate CSRF header matches CSRF cookie
    if (csrfCookie && csrfHeader && csrfCookie === csrfHeader) {
      return true;
    }

    // If both custom header AND cookie are missing for a mutating request relying on cookies
    if (request.cookies?.['refresh_token'] && !csrfHeader) {
      throw new ForbiddenException('CSRF validation failed: Missing X-CSRF-Token header');
    }

    return true;
  }
}
