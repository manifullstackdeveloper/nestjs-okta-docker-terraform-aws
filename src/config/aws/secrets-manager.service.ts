import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  SecretsManagerClient,
  GetSecretValueCommand,
} from '@aws-sdk/client-secrets-manager';

/**
 * AWS Secrets Manager Service
 * 
 * Retrieves sensitive data (passwords, API keys, encryption keys) from AWS Secrets Manager.
 * 
 * Usage:
 * - Local development: Falls back to environment variables
 * - AWS (ECS): Fetches from Secrets Manager using IAM role
 * 
 * Secret Structure:
 * Secrets are stored as JSON objects in Secrets Manager.
 * 
 * Example Secret Name:
 * nestjs-app/dev/database-credentials
 * 
 * Example Secret Value:
 * {
 *   "username": "dbuser",
 *   "password": "secretpassword"
 * }
 */
@Injectable()
export class SecretsManagerService implements OnModuleInit {
  private readonly logger = new Logger(SecretsManagerService.name);
  private secretsClient: SecretsManagerClient;
  private readonly prefix: string;
  private readonly useAws: boolean;
  private cache: Map<string, any> = new Map();

  constructor(private configService: ConfigService) {
    this.prefix = this.configService.get<string>(
      'AWS_SECRETS_PREFIX',
      'nestjs-app/dev',
    );
    this.useAws =
      this.configService.get<string>('NODE_ENV') === 'production' ||
      this.configService.get<boolean>('USE_AWS_CONFIG', false);

    if (this.useAws) {
      const region = this.configService.get<string>('AWS_REGION', 'us-east-1');
      this.secretsClient = new SecretsManagerClient({ region });
      this.logger.log(
        `Secrets Manager initialized for region: ${region}`,
      );
    } else {
      this.logger.log(
        'Using local environment variables (Secrets Manager disabled)',
      );
    }
  }

  async onModuleInit() {
    if (this.useAws) {
      // Pre-load common secrets on module initialization
      await this.loadCommonSecrets();
    }
  }

  /**
   * Get a secret from AWS Secrets Manager
   * @param secretName - Name of the secret (without prefix)
   * @returns Secret value as JSON object or string, or null if not found
   */
  async getSecret<T = any>(secretName: string): Promise<T | null> {
    // Check cache first
    if (this.cache.has(secretName)) {
      return this.cache.get(secretName) as T;
    }

    if (!this.useAws) {
      // Fallback to environment variable
      const envKey = secretName.toUpperCase().replace(/-/g, '_');
      const value = this.configService.get<string>(envKey);
      return value ? (JSON.parse(value) as T) : null;
    }

    try {
      const fullSecretName = `${this.prefix}/${secretName}`;
      const command = new GetSecretValueCommand({
        SecretId: fullSecretName,
      });

      const response = await this.secretsClient.send(command);
      let secretValue: T;

      if (response.SecretString) {
        try {
          // Try to parse as JSON
          secretValue = JSON.parse(response.SecretString) as T;
        } catch {
          // If not JSON, return as string
          secretValue = response.SecretString as unknown as T;
        }
      } else if (response.SecretBinary) {
        // Handle binary secrets (less common)
        secretValue = Buffer.from(response.SecretBinary).toString(
          'utf-8',
        ) as unknown as T;
      } else {
        this.logger.warn(`Secret ${secretName} has no value`);
        return null;
      }

      // Cache the secret
      this.cache.set(secretName, secretValue);
      this.logger.debug(`Loaded secret: ${fullSecretName}`);

      return secretValue;
    } catch (error) {
      this.logger.error(
        `Failed to get secret ${secretName}: ${error.message}`,
      );
      // Fallback to environment variable
      const envKey = secretName.toUpperCase().replace(/-/g, '_');
      const value = this.configService.get<string>(envKey);
      return value ? (JSON.parse(value) as T) : null;
    }
  }

  /**
   * Get a specific field from a secret
   * Useful when secrets are stored as JSON objects
   * @param secretName - Name of the secret
   * @param fieldName - Name of the field to extract
   * @returns Field value or null
   */
  async getSecretField(
    secretName: string,
    fieldName: string,
  ): Promise<string | null> {
    const secret = await this.getSecret<Record<string, any>>(secretName);
    if (secret && typeof secret === 'object' && fieldName in secret) {
      return String(secret[fieldName]);
    }
    return null;
  }

  /**
   * Load common secrets on startup
   */
  private async loadCommonSecrets() {
    const commonSecrets = [
      'database-credentials',
      'encryption-keys',
      'okta-client-secret',
    ];

    for (const secret of commonSecrets) {
      await this.getSecret(secret);
    }
  }

  /**
   * Clear the secrets cache
   */
  clearCache() {
    this.cache.clear();
  }
}

