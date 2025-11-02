import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  SSMClient,
  GetParameterCommand,
  GetParametersByPathCommand,
} from '@aws-sdk/client-ssm';

/**
 * SSM Parameter Store Service
 * 
 * Fetches non-sensitive configuration parameters from AWS Systems Manager Parameter Store.
 * 
 * Usage:
 * - Local development: Falls back to environment variables
 * - AWS (ECS): Fetches from Parameter Store using IAM role
 * 
 * Parameter Path Structure:
 * /nestjs-app/{env}/{param-name}
 * 
 * Example:
 * /nestjs-app/dev/mongodb-uri
 * /nestjs-app/dev/okta-issuer
 */
@Injectable()
export class SSMParameterService implements OnModuleInit {
  private readonly logger = new Logger(SSMParameterService.name);
  private ssmClient: SSMClient;
  private readonly prefix: string;
  private readonly useAws: boolean;
  private cache: Map<string, string> = new Map();

  constructor(private configService: ConfigService) {
    this.prefix = this.configService.get<string>('AWS_SSM_PREFIX', '/nestjs-app/dev');
    this.useAws = this.configService.get<string>('NODE_ENV') === 'production' || 
                  this.configService.get<boolean>('USE_AWS_CONFIG', false);

    if (this.useAws) {
      const region = this.configService.get<string>('AWS_REGION', 'us-east-1');
      this.ssmClient = new SSMClient({ region });
      this.logger.log(`SSM Parameter Store initialized for region: ${region}`);
    } else {
      this.logger.log('Using local environment variables (SSM disabled)');
    }
  }

  async onModuleInit() {
    if (this.useAws) {
      // Pre-load common parameters on module initialization
      await this.loadCommonParameters();
    }
  }

  /**
   * Get a single parameter from SSM Parameter Store
   * @param paramName - Name of the parameter (without prefix)
   * @returns Parameter value or null if not found
   */
  async getParameter(paramName: string): Promise<string | null> {
    // Check cache first
    if (this.cache.has(paramName)) {
      return this.cache.get(paramName)!;
    }

    if (!this.useAws) {
      // Fallback to environment variable
      const envKey = paramName.toUpperCase().replace(/-/g, '_');
      return this.configService.get<string>(envKey) || null;
    }

    try {
      const fullPath = `${this.prefix}/${paramName}`;
      const command = new GetParameterCommand({
        Name: fullPath,
        WithDecryption: false, // Not needed for non-sensitive params
      });

      const response = await this.ssmClient.send(command);
      const value = response.Parameter?.Value || null;

      if (value) {
        this.cache.set(paramName, value);
        this.logger.debug(`Loaded parameter: ${fullPath}`);
      }

      return value;
    } catch (error) {
      this.logger.error(`Failed to get parameter ${paramName}: ${error.message}`);
      // Fallback to environment variable
      const envKey = paramName.toUpperCase().replace(/-/g, '_');
      return this.configService.get<string>(envKey) || null;
    }
  }

  /**
   * Get multiple parameters by path
   * @param path - Path to fetch parameters from
   * @returns Map of parameter names to values
   */
  async getParametersByPath(path?: string): Promise<Map<string, string>> {
    if (!this.useAws) {
      return new Map();
    }

    try {
      const fullPath = path || this.prefix;
      const command = new GetParametersByPathCommand({
        Path: fullPath,
        Recursive: true,
        WithDecryption: false,
      });

      const response = await this.ssmClient.send(command);
      const params = new Map<string, string>();

      response.Parameters?.forEach((param) => {
        if (param.Name && param.Value) {
          // Extract just the parameter name without the full path
          const paramName = param.Name.replace(`${this.prefix}/`, '');
          params.set(paramName, param.Value);
          this.cache.set(paramName, param.Value);
        }
      });

      this.logger.log(`Loaded ${params.size} parameters from ${fullPath}`);
      return params;
    } catch (error) {
      this.logger.error(`Failed to get parameters from path ${path}: ${error.message}`);
      return new Map();
    }
  }

  /**
   * Load common parameters on startup
   */
  private async loadCommonParameters() {
    const commonParams = [
      'mongodb-uri',
      'postgres-host',
      'postgres-port',
      'postgres-database',
      'okta-issuer',
      'okta-audience',
      'swagger-enabled',
    ];

    for (const param of commonParams) {
      await this.getParameter(param);
    }
  }

  /**
   * Clear the parameter cache
   */
  clearCache() {
    this.cache.clear();
  }
}

