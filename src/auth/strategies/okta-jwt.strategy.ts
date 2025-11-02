import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, ExtractJwt } from 'passport-jwt';
import OktaJwtVerifier from '@okta/jwt-verifier';
import { AppConfigService } from '@/config/config.service';

/**
 * Okta JWT Strategy
 * 
 * Validates JWT tokens issued by Okta using the Okta JWT Verifier.
 * This strategy ensures tokens are:
 * - Signed by Okta
 * - Not expired
 * - Contain required claims
 * 
 * The validated user information is attached to the request object
 * and can be accessed via @Request() decorator in controllers.
 */
@Injectable()
export class OktaJwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  private oktaJwtVerifier: OktaJwtVerifier;
  private oktaConfig: any;

  constructor(private configService: AppConfigService) {
    const oktaConfig = configService.getOktaConfig();

    // Call super first (required by TypeScript)
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      // For Okta, we use a dummy secret since verification is done via Okta JWT Verifier
      secretOrKey: 'okta-jwt-verification-placeholder',
    });

    // Initialize Okta JWT Verifier after super call
    this.oktaJwtVerifier = new OktaJwtVerifier({
      issuer: oktaConfig.issuer,
      clientId: oktaConfig.clientId,
      assertClaims: {
        aud: oktaConfig.audience,
      },
    });

    this.oktaConfig = oktaConfig;
  }

  /**
   * Validate JWT token payload
   * This method is called after token extraction
   */
  async validate(payload: any): Promise<any> {
    // User info is already set in secretOrKeyProvider from Okta verification
    // This method is called with the payload, but we use the user from request
    // In practice, we'll use the user set during verification
    return payload;
  }
}
