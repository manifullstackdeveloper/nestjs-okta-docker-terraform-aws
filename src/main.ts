import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import * as helmet from 'helmet';
import { AppModule } from './app.module';
import { AppConfigService } from './config/config.service';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { createWinstonLogger } from './common/utils/logger.util';

/**
 * Application Bootstrap
 * 
 * Initializes and starts the NestJS application with:
 * - Security middleware (Helmet)
 * - CORS configuration
 * - Global validation pipes
 * - Swagger documentation
 * - Swagger API documentation
 */
async function bootstrap() {
  // Create NestJS application
  const app = await NestFactory.create(AppModule, {
    logger: createWinstonLogger(),
  });

  // Get configuration service and wait for it to initialize
  const configService = app.get(AppConfigService);
  
  // Get port from config or environment
  const port = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;
  const apiPrefix = process.env.API_PREFIX || 'api';
  const isProduction = process.env.NODE_ENV === 'production';

  // Security middleware
  app.use(helmet.default());

  // CORS configuration
  app.enableCors({
    origin: isProduction
      ? process.env.ALLOWED_ORIGINS?.split(',') || []
      : '*', // Allow all origins in development
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  // Global prefix for all routes
  app.setGlobalPrefix(apiPrefix);

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // Strip properties that don't have decorators
      forbidNonWhitelisted: true, // Throw error if non-whitelisted properties are present
      transform: true, // Automatically transform payloads to DTO instances
      transformOptions: {
        enableImplicitConversion: true, // Automatically convert primitive types
      },
    }),
  );

  // Global exception filter
  app.useGlobalFilters(new HttpExceptionFilter());

  // Swagger API Documentation
  if (configService.isSwaggerEnabled()) {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('NestJS Enterprise API')
      .setDescription(
        'Enterprise-grade NestJS backend API with Okta authentication, AWS integration, and multi-database support',
      )
      .setVersion('1.0')
      .addBearerAuth(
        {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          name: 'JWT',
          description: 'Enter JWT token',
          in: 'header',
        },
        'JWT-auth', // This name here is important for matching up with @ApiBearerAuth() in your controller!
      )
      .addTag('Authentication', 'Authentication endpoints')
      .addTag('Users', 'User management endpoints (MongoDB)')
      .addTag('Products', 'Product management endpoints (PostgreSQL)')
      .build();

    const swaggerDocument = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup('api/docs', app, swaggerDocument, {
      swaggerOptions: {
        persistAuthorization: true, // Persist authorization in browser
      },
    });
  }

  // Start server
  await app.listen(port);

  // Log startup information
  console.log(`🚀 Application is running on: http://localhost:${port}/${apiPrefix}`);
  const swaggerEnabled = process.env.SWAGGER_ENABLED !== 'false';
  if (swaggerEnabled) {
    console.log(`📚 Swagger documentation: http://localhost:${port}/${apiPrefix}/docs`);
  }
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
}

bootstrap().catch((error) => {
  console.error('Failed to start application:', error);
  process.exit(1);
});

