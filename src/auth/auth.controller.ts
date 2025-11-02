import { Controller, Get, Request, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { ProfileDto } from './dto/profile.dto';

/**
 * Authentication Controller
 * 
 * Handles authentication-related endpoints.
 * 
 * Endpoints:
 * - GET /auth/profile - Get current user profile (protected)
 */
@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /**
   * Get current user profile
   * 
   * Returns the authenticated user's profile information extracted from the JWT token.
   * Requires a valid JWT token in the Authorization header.
   * 
   * @param req - Express request object with user from JWT
   * @returns User profile
   */
  @Get('profile')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current user profile' })
  @ApiResponse({
    status: 200,
    description: 'User profile retrieved successfully',
    type: ProfileDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized - Invalid or missing token' })
  getProfile(@Request() req): ProfileDto {
    // User object is populated by OktaJwtStrategy after token validation
    return this.authService.getProfile(req.user);
  }
}

