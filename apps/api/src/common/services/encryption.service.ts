import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';

@Injectable()
export class EncryptionService {
  private readonly algorithm = 'aes-256-gcm';
  private readonly key: Buffer;

  constructor(private readonly configService: ConfigService) {
    const masterSecret = this.configService.get<string>(
      'ENCRYPTION_MASTER_KEY',
      'axiavault-master-encryption-key-32bytes-secret!',
    );
    // Derive a 256-bit (32-byte) key using PBKDF2/scrypt
    this.key = crypto.scryptSync(masterSecret, 'axiavault-aes-256-salt', 32);
  }

  /**
   * Encrypts plain text using AES-256-GCM.
   * Returns string format `iv:authTag:ciphertext`
   */
  encrypt(text: string): string {
    if (!text) return text;
    const iv = crypto.randomBytes(12); // 96-bit IV standard for GCM
    const cipher = crypto.createCipheriv(this.algorithm, this.key, iv);

    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');

    const authTag = cipher.getAuthTag().toString('hex');

    return `${iv.toString('hex')}:${authTag}:${encrypted}`;
  }

  /**
   * Decrypts AES-256-GCM formatted ciphertext `iv:authTag:ciphertext`
   */
  decrypt(ciphertext: string): string {
    if (!ciphertext || !ciphertext.includes(':')) {
      return ciphertext;
    }

    const parts = ciphertext.split(':');
    if (parts.length !== 3) return ciphertext;

    const [ivHex, authTagHex, encryptedHex] = parts;
    const iv = Buffer.from(ivHex, 'hex');
    const authTag = Buffer.from(authTagHex, 'hex');

    const decipher = crypto.createDecipheriv(this.algorithm, this.key, iv);
    decipher.setAuthTag(authTag);

    let decrypted = decipher.update(encryptedHex, 'hex', 'utf8');
    decrypted += decipher.final('utf8');

    return decrypted;
  }

  /**
   * Scans a Record's values payload and automatically encrypts sensitive fields
   * (passwords, secrets, keys, pins, tokens, IBANs) at rest.
   */
  encryptRecordValues(values: Record<string, any>): Record<string, any> {
    if (!values) return {};
    const result: Record<string, any> = {};

    for (const [key, val] of Object.entries(values)) {
      if (typeof val === 'string' && val.length > 0) {
        const lowerKey = key.toLowerCase();
        const isSensitive =
          lowerKey.includes('password') ||
          lowerKey.includes('mot de passe') ||
          lowerKey.includes('secret') ||
          lowerKey.includes('key') ||
          lowerKey.includes('clé') ||
          lowerKey.includes('token') ||
          lowerKey.includes('pin') ||
          lowerKey.includes('iban') ||
          lowerKey.includes('card');

        if (isSensitive && !val.startsWith('enc:')) {
          result[key] = `enc:${this.encrypt(val)}`;
        } else {
          result[key] = val;
        }
      } else {
        result[key] = val;
      }
    }
    return result;
  }

  /**
   * Decrypts sensitive fields marked with `enc:` prefix in Record values.
   */
  decryptRecordValues(values: Record<string, any>): Record<string, any> {
    if (!values) return {};
    const result: Record<string, any> = {};

    for (const [key, val] of Object.entries(values)) {
      if (typeof val === 'string' && val.startsWith('enc:')) {
        try {
          const rawCipher = val.replace('enc:', '');
          result[key] = this.decrypt(rawCipher);
        } catch {
          result[key] = val;
        }
      } else {
        result[key] = val;
      }
    }
    return result;
  }
}
