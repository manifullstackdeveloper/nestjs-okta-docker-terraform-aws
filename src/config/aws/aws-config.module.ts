import { Module } from '@nestjs/common';
import { SSMParameterService } from './ssm-parameter.service';
import { SecretsManagerService } from './secrets-manager.service';

/**
 * AWS Configuration Module
 * 
 * Provides AWS services for fetching configuration and secrets:
 * - SSM Parameter Store: Non-sensitive configuration
 * - Secrets Manager: Sensitive data (passwords, keys, etc.)
 */
@Module({
  providers: [SSMParameterService, SecretsManagerService],
  exports: [SSMParameterService, SecretsManagerService],
})
export class AwsConfigModule {}

