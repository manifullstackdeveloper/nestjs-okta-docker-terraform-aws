import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigService } from '@nestjs/config';

/**
 * MongoDB Configuration Module
 * 
 * Configures MongoDB connection using Mongoose.
 * Connection URI is loaded from AWS SSM Parameter Store or environment variables.
 */
@Module({
  imports: [
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => {
        // Get MongoDB URI from environment or use default for local development
        const mongodbUri = configService.get<string>('MONGODB_URI', 'mongodb://localhost:27017/nestjs-app');
        const database = mongodbUri.split('/').pop() || 'nestjs-app';
        
        return {
          uri: mongodbUri,
          dbName: database,
        };
      },
    }),
  ],
  exports: [MongooseModule],
})
export class DatabaseModule {}

