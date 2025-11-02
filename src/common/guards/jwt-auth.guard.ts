import { ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { OktaGuard } from './okta.guard';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import { AppConfigService } from '@/config/config.service';

/**
 * JWT Authentication Guard
 * 
 * Protects routes by requiring a valid JWT token from Okta.
 * Routes decorated with @Public() will bypass this guard.
 * 
 * This guard uses OktaGuard to validate JWT tokens from Okta
 * and extract user information.
 */
@Injectable()
export class JwtAuthGuard extends OktaGuard {
  constructor(
    private reflector: Reflector,
    configService: AppConfigService,
  ) {
    super(configService);
  }

  /**
   * Check if the route is marked as public
   * If public, allow access without authentication
   */
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    return super.canActivate(context);
  }
}

