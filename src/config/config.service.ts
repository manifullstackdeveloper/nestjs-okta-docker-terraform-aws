import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService as NestConfigService } from '@nestjs/config';
import { SSMParameterService } from './aws/ssm-parameter.service';
import { SecretsManagerService } from './aws/secrets-manager.service';
import { AppConfig, DatabaseConfig, OktaConfig, EncryptionConfig } from './interfaces/config.interface';

/**
 * Configuration Service
 * 
 * Central service for accessing all application configuration.
 * Integrates with AWS SSM Parameter Store and Secrets Manager for production,
 * falls back to environment variables for local development.
 * 
 * This service provides a unified interface for accessing configuration,
 * abstracting away the complexity of AWS services.
 */
@Injectable()
export class AppConfigService implements OnModuleInit {
  private readonly logger = new Logger(AppConfigService.name);
  private appConfig: Partial<AppConfig> = {};

  constructor(
    private nestConfigService: NestConfigService,
    private ssmParameterService: SSMParameterService,
    private secretsManagerService: SecretsManagerService,
  ) {}

  async onModuleInit() {
    await this.loadConfiguration();
    this.logger.log('Configuration loaded successfully');
  }

  /**
   * Load all configuration from various sources
   */
  private async loadConfiguration() {
    // Load basic app configuration
    this.appConfig.port = this.nestConfigService.get<number>('PORT', 3000);
    this.appConfig.nodeEnv = this.nestConfigService.get<string>('NODE_ENV', 'development');
    this.appConfig.apiPrefix = this.nestConfigService.get<string>('API_PREFIX', 'api');
    this.appConfig.swaggerEnabled = 
      this.nestConfigService.get<boolean>('SWAGGER_ENABLED', true);

    // Load AWS configuration
    this.appConfig.aws = {
      region: this.nestConfigService.get<string>('AWS_REGION', 'us-east-1'),
      ssmPrefix: this.nestConfigService.get<string>('AWS_SSM_PREFIX', '/nestjs-app/dev'),
      secretsPrefix: this.nestConfigService.get<string>('AWS_SECRETS_PREFIX', 'nestjs-app/dev'),
    };

    // Load database configuration
    this.appConfig.database = await this.loadDatabaseConfig();

    // Load Okta configuration
    this.appConfig.okta = await this.loadOktaConfig();

    // Load encryption configuration
    this.appConfig.encryption = await this.loadEncryptionConfig();
  }

  /**
   * Load database configuration from SSM and Secrets Manager
   */
  private async loadDatabaseConfig(): Promise<DatabaseConfig> {
    // MongoDB configuration
    const mongodbUri = await this.ssmParameterService.getParameter('mongodb-uri') ||
      this.nestConfigService.get<string>('MONGODB_URI', 'mongodb://localhost:27017/nestjs-app');

    // PostgreSQL configuration
    const postgresHost = await this.ssmParameterService.getParameter('postgres-host') ||
      this.nestConfigService.get<string>('POSTGRES_HOST', 'localhost');
    
    const postgresPort = parseInt(
      await this.ssmParameterService.getParameter('postgres-port') ||
      this.nestConfigService.get<string>('POSTGRES_PORT', '5432'),
      10,
    );

    const postgresDatabase = await this.ssmParameterService.getParameter('postgres-database') ||
      this.nestConfigService.get<string>('POSTGRES_DATABASE', 'nestjs_app');

    // Database credentials from Secrets Manager
    const dbCredentials = await this.secretsManagerService.getSecret<{
      username: string;
      password: string;
    }>('database-credentials');

    return {
      mongodb: {
        uri: mongodbUri,
        database: mongodbUri.split('/').pop() || 'nestjs-app',
      },
      postgres: {
        host: postgresHost,
        port: postgresPort,
        database: postgresDatabase,
        username: dbCredentials?.username || this.nestConfigService.get<string>('POSTGRES_USER', 'postgres'),
        password: dbCredentials?.password || this.nestConfigService.get<string>('POSTGRES_PASSWORD', 'postgres'),
        ssl: this.nestConfigService.get<boolean>('POSTGRES_SSL', false),
      },
    };
  }

  /**
   * Load Okta configuration from SSM and Secrets Manager
   */
  private async loadOktaConfig(): Promise<OktaConfig> {
    const issuer = await this.ssmParameterService.getParameter('okta-issuer') ||
      this.nestConfigService.get<string>('OKTA_ISSUER', '');

    const audience = await this.ssmParameterService.getParameter('okta-audience') ||
      this.nestConfigService.get<string>('OKTA_AUDIENCE', '');

    const clientId = await this.ssmParameterService.getParameter('okta-client-id') ||
      this.nestConfigService.get<string>('OKTA_CLIENT_ID', '');

    return {
      issuer,
      audience,
      clientId,
    };
  }

  /**
   * Load encryption configuration from Secrets Manager
   */
  private async loadEncryptionConfig(): Promise<EncryptionConfig> {
    const encryptionKeys = await this.secretsManagerService.getSecret<{
      aesKey: string;
      rsaPublicKey?: string;
      rsaPrivateKey?: string;
    }>('encryption-keys');

    return {
      aesKey: encryptionKeys?.aesKey || this.nestConfigService.get<string>('AES_KEY', ''),
      rsaPublicKey: encryptionKeys?.rsaPublicKey,
      rsaPrivateKey: encryptionKeys?.rsaPrivateKey,
    };
  }

  /**
   * Get the complete application configuration
   */
  getConfig(): AppConfig {
    return this.appConfig as AppConfig;
  }

  /**
   * Get a specific configuration value
   */
  get<T = any>(key: keyof AppConfig): T {
    return this.appConfig[key] as T;
  }

  /**
   * Get database configuration
   */
  getDatabaseConfig(): DatabaseConfig {
    return this.appConfig.database!;
  }

  /**
   * Get Okta configuration
   */
  getOktaConfig(): OktaConfig | undefined {
    return this.appConfig.okta;
  }

  /**
   * Get encryption configuration
   */
  getEncryptionConfig(): EncryptionConfig {
    return this.appConfig.encryption!;
  }

  /**
   * Check if running in production
   */
  isProduction(): boolean {
    return this.appConfig.nodeEnv === 'production';
  }

  /**
   * Check if Swagger is enabled
   */
  isSwaggerEnabled(): boolean {
    return this.appConfig.swaggerEnabled ?? true;
  }
}

