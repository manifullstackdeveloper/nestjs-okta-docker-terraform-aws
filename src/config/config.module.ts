import { Module, Global } from '@nestjs/common';
import { ConfigModule as NestConfigModule } from '@nestjs/config';
import { AwsConfigModule } from './aws/aws-config.module';
import { AppConfigService } from './config.service';
import { SSMParameterService } from './aws/ssm-parameter.service';
import { SecretsManagerService } from './aws/secrets-manager.service';

/**
 * Configuration Module
 * 
 * Global module that provides configuration services throughout the application.
 * 
 * Features:
 * - Loads environment variables from .env files
 * - Integrates with AWS SSM Parameter Store
 * - Integrates with AWS Secrets Manager
 * - Provides unified configuration service
 */
@Global()
@Module({
  imports: [
    NestConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
      ignoreEnvFile: false,
    }),
    AwsConfigModule,
  ],
  providers: [AppConfigService, SSMParameterService, SecretsManagerService],
  exports: [AppConfigService, SSMParameterService, SecretsManagerService],
})
export class ConfigModule {}

