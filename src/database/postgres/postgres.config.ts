import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { Module } from '@nestjs/common';

/**
 * PostgreSQL Configuration Module
 * 
 * Configures PostgreSQL connection using TypeORM.
 * Connection details are loaded from AWS SSM Parameter Store and Secrets Manager.
 */
@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => {
        const nodeEnv = configService.get<string>('NODE_ENV', 'development');
        const isProduction = nodeEnv === 'production';
        
        return {
          type: 'postgres',
          host: configService.get<string>('POSTGRES_HOST', 'localhost'),
          port: configService.get<number>('POSTGRES_PORT', 5432),
          database: configService.get<string>('POSTGRES_DATABASE', 'nestjs_app'),
          username: configService.get<string>('POSTGRES_USER', 'postgres'),
          password: configService.get<string>('POSTGRES_PASSWORD', 'postgres'),
          ssl: configService.get<boolean>('POSTGRES_SSL', false) ? { rejectUnauthorized: false } : false,
          synchronize: false, // Never use true in production!
          logging: isProduction ? false : ['error', 'warn'],
          entities: [__dirname + '/../../**/*.entity{.ts,.js}'],
          migrations: [__dirname + '/../../migrations/**/*{.ts,.js}'],
        };
      },
    }),
  ],
  exports: [TypeOrmModule],
})
export class PostgresDatabaseModule {}

