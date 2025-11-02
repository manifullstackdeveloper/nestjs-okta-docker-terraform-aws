/**
 * Configuration Interfaces
 * 
 * Defines the structure of application configuration.
 * These interfaces ensure type safety when accessing configuration values.
 */

export interface DatabaseConfig {
  mongodb: {
    uri: string;
    database: string;
  };
  postgres: {
    host: string;
    port: number;
    database: string;
    username: string;
    password: string;
    ssl: boolean;
  };
}

export interface OktaConfig {
  issuer: string;
  audience: string;
  clientId: string;
}

export interface EncryptionConfig {
  aesKey: string;
  rsaPublicKey?: string;
  rsaPrivateKey?: string;
}

export interface AppConfig {
  port: number;
  nodeEnv: string;
  apiPrefix: string;
  swaggerEnabled: boolean;
  database: DatabaseConfig;
  okta: OktaConfig;
  encryption: EncryptionConfig;
  aws: {
    region: string;
    ssmPrefix: string;
    secretsPrefix: string;
  };
}

