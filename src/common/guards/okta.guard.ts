import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import OktaJwtVerifier from '@okta/jwt-verifier';
import { AppConfigService } from '@/config/config.service';

/**
 * Okta JWT Guard
 * 
 * Custom guard that validates JWT tokens from Okta using Okta JWT Verifier.
 * This guard directly verifies tokens and attaches user information to the request.
 */
@Injectable()
export class OktaGuard implements CanActivate {
  private oktaJwtVerifier: OktaJwtVerifier | null = null;

  constructor(private configService: AppConfigService) {}

  /**
   * Initialize Okta JWT Verifier lazily (on first use)
   * This is necessary because config may not be loaded during module initialization
   */
  private getOktaVerifier(): OktaJwtVerifier {
    if (!this.oktaJwtVerifier) {
      const oktaConfig = this.configService.getOktaConfig();
      
      if (!oktaConfig || !oktaConfig.issuer || !oktaConfig.clientId) {
        throw new UnauthorizedException(
          'Okta configuration is not properly set up. Please configure OKTA_ISSUER, OKTA_AUDIENCE, and OKTA_CLIENT_ID.',
        );
      }

      // Initialize Okta JWT Verifier
      this.oktaJwtVerifier = new OktaJwtVerifier({
        issuer: oktaConfig.issuer,
        clientId: oktaConfig.clientId,
        assertClaims: {
          aud: oktaConfig.audience,
        },
      });
    }
    return this.oktaJwtVerifier;
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('Missing or invalid authorization header');
    }

    const token = authHeader.substring(7);

    try {
      const oktaConfig = this.configService.getOktaConfig();
      const verifier = this.getOktaVerifier();

      // Verify token with Okta
      const jwt = await verifier.verifyAccessToken(
        token,
        oktaConfig.audience,
      );

      // Extract user information from token claims
      const user = {
        id: jwt.claims.sub,
        email: jwt.claims.email || jwt.claims.preferred_username,
        name:
          jwt.claims.name ||
          `${jwt.claims.given_name || ''} ${jwt.claims.family_name || ''}`.trim(),
        groups: jwt.claims.groups || [],
        roles: jwt.claims.roles || [],
        ...jwt.claims,
      };

      // Attach user to request
      request.user = user;

      return true;
    } catch (error) {
      throw new UnauthorizedException(`Token validation failed: ${error.message}`);
    }
  }
}

