import { WinstonModule } from 'nest-winston';
import * as winston from 'winston';

/**
 * Logger Utility
 * 
 * Configures Winston logger for the application.
 * Provides structured logging with different log levels and formats.
 * 
 * Log Levels:
 * - error: Error logs
 * - warn: Warning logs
 * - info: Informational logs
 * - debug: Debug logs
 * - verbose: Verbose logs
 * 
 * In production, logs are written to files and console.
 * In development, logs are written to console with color formatting.
 */
export const createWinstonLogger = () => {
  const isProduction = process.env.NODE_ENV === 'production';

  return WinstonModule.createLogger({
    level: process.env.LOG_LEVEL || (isProduction ? 'info' : 'debug'),
    format: winston.format.combine(
      winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
      winston.format.errors({ stack: true }),
      winston.format.splat(),
      winston.format.json(),
    ),
    defaultMeta: { service: 'nestjs-enterprise-backend' },
    transports: [
      // Console transport for all environments
      new winston.transports.Console({
        format: winston.format.combine(
          winston.format.colorize(),
          winston.format.printf(
            ({ timestamp, level, message, context, ...meta }) => {
              return `${timestamp} [${context || 'Application'}] ${level}: ${message} ${
                Object.keys(meta).length ? JSON.stringify(meta, null, 2) : ''
              }`;
            },
          ),
        ),
      }),
      // File transports for production
      ...(isProduction
        ? [
            new winston.transports.File({
              filename: 'logs/error.log',
              level: 'error',
              maxsize: 5242880, // 5MB
              maxFiles: 5,
            }),
            new winston.transports.File({
              filename: 'logs/combined.log',
              maxsize: 5242880, // 5MB
              maxFiles: 5,
            }),
          ]
        : []),
    ],
  });
};

