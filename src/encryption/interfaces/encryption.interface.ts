/**
 * Encryption Interfaces
 * 
 * Defines interfaces for encryption operations.
 */

export interface EncryptResult {
  encrypted: string;
  iv?: string; // Initialization vector for AES
}

export interface DecryptOptions {
  encrypted: string;
  iv?: string; // Required for AES decryption
}

