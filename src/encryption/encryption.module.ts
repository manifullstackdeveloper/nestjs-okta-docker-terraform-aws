import { Module } from '@nestjs/common';
import { EncryptionService } from './encryption.service';

/**
 * Encryption Module
 * 
 * Provides encryption and decryption services.
 * 
 * Features:
 * - AES-256-GCM symmetric encryption
 * - RSA-2048 asymmetric encryption
 * - Key management via AWS Secrets Manager
 */
@Module({
  providers: [EncryptionService],
  exports: [EncryptionService],
})
export class EncryptionModule {}

