import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

/**
 * Authentication Module
 * 
 * Provides authentication functionality using Okta JWT tokens.
 * 
 * Components:
 * - AuthService: Handles authentication business logic
 * - AuthController: Exposes authentication endpoints
 * 
 * Note: Okta JWT verification is handled by OktaGuard in common/guards
 */
@Module({
  controllers: [AuthController],
  providers: [AuthService],
  exports: [AuthService],
})
export class AuthModule {}

