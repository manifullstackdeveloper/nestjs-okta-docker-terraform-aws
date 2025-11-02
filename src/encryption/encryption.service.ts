import { Injectable, Logger } from '@nestjs/common';
import * as crypto from 'crypto';
import { AppConfigService } from '@/config/config.service';
import { EncryptResult, DecryptOptions } from './interfaces/encryption.interface';

/**
 * Encryption Service
 * 
 * Provides encryption and decryption functionality using:
 * - AES-256-GCM: Symmetric encryption for sensitive data
 * - RSA-2048: Asymmetric encryption for key exchange scenarios
 * 
 * Encryption keys are loaded from AWS Secrets Manager or environment variables.
 * 
 * Security Notes:
 * - AES-GCM provides authenticated encryption (prevents tampering)
 * - RSA keys should be 2048-bit or higher for production
 * - Never log or expose encryption keys
 */
@Injectable()
export class EncryptionService {
  private readonly logger = new Logger(EncryptionService.name);
  private readonly aesKey: Buffer;
  private readonly rsaPublicKey?: string;
  private readonly rsaPrivateKey?: string;
  private readonly ALGORITHM_AES = 'aes-256-gcm';
  private readonly RSA_KEY_LENGTH = 2048;

  constructor(private configService: AppConfigService) {
    const encryptionConfig = configService.getEncryptionConfig();

    // Validate and load AES key
    if (!encryptionConfig?.aesKey) {
      // For local development, generate a default key if not provided
      // In production, this should be set via environment variables or AWS Secrets Manager
      this.logger.warn('AES key not found. Generating a temporary key for local development.');
      const tempKey = EncryptionService.generateAESKey();
      this.aesKey = Buffer.from(tempKey, 'hex');
      this.logger.warn('⚠️  WARNING: Using temporary encryption key. Set AES_KEY environment variable for production use.');
    } else {
      this.aesKey = Buffer.from(encryptionConfig.aesKey, 'hex');
    }

    // Validate AES key length (256 bits = 32 bytes = 64 hex characters)
    if (this.aesKey.length !== 32) {
      throw new Error('AES key must be 256 bits (32 bytes, 64 hex characters)');
    }

    // Load RSA keys if available
    this.rsaPublicKey = encryptionConfig?.rsaPublicKey;
    this.rsaPrivateKey = encryptionConfig?.rsaPrivateKey;

    this.logger.log('Encryption service initialized');
  }

  /**
   * Encrypt data using AES-256-GCM
   * 
   * @param data - Data to encrypt (string or Buffer)
   * @returns Encrypted data and initialization vector
   */
  async encrypt(data: string | Buffer): Promise<EncryptResult> {
    try {
      const dataBuffer = typeof data === 'string' ? Buffer.from(data, 'utf-8') : data;

      // Generate random initialization vector (IV)
      const iv = crypto.randomBytes(16);

      // Create cipher
      const cipher = crypto.createCipheriv(this.ALGORITHM_AES, this.aesKey, iv);

      // Encrypt data
      let encrypted = cipher.update(dataBuffer);
      encrypted = Buffer.concat([encrypted, cipher.final()]);

      // Get authentication tag (prevents tampering)
      const authTag = cipher.getAuthTag();

      // Combine encrypted data and auth tag
      const encryptedWithTag = Buffer.concat([encrypted, authTag]);

      return {
        encrypted: encryptedWithTag.toString('base64'),
        iv: iv.toString('base64'),
      };
    } catch (error) {
      this.logger.error(`AES encryption failed: ${error.message}`);
      throw new Error('Encryption failed');
    }
  }

  /**
   * Decrypt data using AES-256-GCM
   * 
   * @param options - Decryption options (encrypted data and IV)
   * @returns Decrypted data as string
   */
  async decrypt(options: DecryptOptions): Promise<string> {
    try {
      if (!options.iv) {
        throw new Error('Initialization vector (IV) is required for decryption');
      }

      const encryptedBuffer = Buffer.from(options.encrypted, 'base64');
      const iv = Buffer.from(options.iv, 'base64');

      // Extract auth tag (last 16 bytes)
      const authTag = encryptedBuffer.slice(-16);
      const encrypted = encryptedBuffer.slice(0, -16);

      // Create decipher
      const decipher = crypto.createDecipheriv(this.ALGORITHM_AES, this.aesKey, iv);
      decipher.setAuthTag(authTag);

      // Decrypt data
      let decrypted = decipher.update(encrypted);
      decrypted = Buffer.concat([decrypted, decipher.final()]);

      return decrypted.toString('utf-8');
    } catch (error) {
      this.logger.error(`AES decryption failed: ${error.message}`);
      throw new Error('Decryption failed');
    }
  }

  /**
   * Encrypt data using RSA
   * 
   * @param data - Data to encrypt (string)
   * @returns Encrypted data as base64 string
   */
  async encryptRSA(data: string): Promise<string> {
    if (!this.rsaPublicKey) {
      throw new Error('RSA public key is not configured');
    }

    try {
      // RSA encryption can only encrypt small amounts of data
      // Max data size = key size / 8 - padding overhead
      // For 2048-bit RSA, max is ~245 bytes
      const maxDataSize = (this.RSA_KEY_LENGTH / 8) - 11; // PKCS1 padding

      if (Buffer.from(data, 'utf-8').length > maxDataSize) {
        throw new Error(
          `Data too large for RSA encryption. Max size: ${maxDataSize} bytes`,
        );
      }

      const encrypted = crypto.publicEncrypt(
        {
          key: this.rsaPublicKey,
          padding: crypto.constants.RSA_PKCS1_PADDING,
        },
        Buffer.from(data, 'utf-8'),
      );

      return encrypted.toString('base64');
    } catch (error) {
      this.logger.error(`RSA encryption failed: ${error.message}`);
      throw new Error('RSA encryption failed');
    }
  }

  /**
   * Decrypt data using RSA
   * 
   * @param encryptedData - Encrypted data as base64 string
   * @returns Decrypted data as string
   */
  async decryptRSA(encryptedData: string): Promise<string> {
    if (!this.rsaPrivateKey) {
      throw new Error('RSA private key is not configured');
    }

    try {
      const decrypted = crypto.privateDecrypt(
        {
          key: this.rsaPrivateKey,
          padding: crypto.constants.RSA_PKCS1_PADDING,
        },
        Buffer.from(encryptedData, 'base64'),
      );

      return decrypted.toString('utf-8');
    } catch (error) {
      this.logger.error(`RSA decryption failed: ${error.message}`);
      throw new Error('RSA decryption failed');
    }
  }

  /**
   * Generate a random encryption key for AES-256
   * Utility method for key generation
   * 
   * @returns Random 256-bit key as hex string
   */
  static generateAESKey(): string {
    return crypto.randomBytes(32).toString('hex');
  }

  /**
   * Generate RSA key pair
   * Utility method for key pair generation
   * 
   * @returns Object with public and private keys
   */
  static generateRSAKeyPair(): { publicKey: string; privateKey: string } {
    const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', {
      modulusLength: 2048,
      publicKeyEncoding: {
        type: 'spki',
        format: 'pem',
      },
      privateKeyEncoding: {
        type: 'pkcs8',
        format: 'pem',
      },
    });

    return { publicKey, privateKey };
  }
}

