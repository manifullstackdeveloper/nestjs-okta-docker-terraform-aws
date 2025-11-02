import { Injectable } from '@nestjs/common';
import { ProfileDto } from './dto/profile.dto';

/**
 * Authentication Service
 * 
 * Provides authentication-related business logic.
 * Currently handles user profile retrieval from validated JWT tokens.
 * 
 * In a more complex system, this service could also handle:
 * - User registration
 * - Token refresh
 * - Logout
 * - Session management
 */
@Injectable()
export class AuthService {
  /**
   * Get user profile from JWT token claims
   * The user object is populated by the OktaJwtStrategy after token validation
   * 
   * @param user - User object from validated JWT token
   * @returns User profile DTO
   */
  getProfile(user: any): ProfileDto {
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      groups: user.groups || [],
      roles: user.roles || [],
    };
  }
}

