import { Module, NestModule, MiddlewareConsumer } from '@nestjs/common';
import { APP_GUARD, APP_FILTER, APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { ConfigModule } from './config/config.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ProductsModule } from './products/products.module';
import { EncryptionModule } from './encryption/encryption.module';
import { HealthController } from './common/controllers/health.controller';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { ValidationPipe } from './common/pipes/validation.pipe';
/**
 * Root Application Module
 * 
 * Configures all modules, global guards, filters, interceptors, and pipes.
 * This is the entry point for the NestJS application.
 */
@Module({
  imports: [
    // Rate limiting configuration
    ThrottlerModule.forRoot([
      {
        ttl: 60000, // Time window in milliseconds (1 minute)
        limit: 100, // Maximum number of requests per window
      },
    ]),

    // Application modules
    ConfigModule,
    AuthModule,
    UsersModule,
    ProductsModule,
    EncryptionModule,
  ],
  controllers: [HealthController],
  providers: [
    // Global guards
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard, // Rate limiting guard
    },
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard, // JWT authentication guard (can be overridden with @Public())
    },

    // Global filters
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter, // Global exception filter
    },

    // Global interceptors
    {
      provide: APP_INTERCEPTOR,
      useClass: LoggingInterceptor, // Request/response logging
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: TransformInterceptor, // Response transformation
    },

    // Global pipes
    {
      provide: APP_PIPE,
      useClass: ValidationPipe, // Global validation pipe
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    // Add any middleware here if needed
    // Example: consumer.apply(HelmetMiddleware).forRoutes('*');
  }
}

