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
      'azerdatavolt-master-encryption-key-32bytes-secret!',
    );
    this.key = crypto.scryptSync(masterSecret, 'azerdatavolt-aes-256-salt', 32);
  }

  encrypt(text: string): string {
    if (!text) return text;
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv(this.algorithm, this.key, iv);

    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');

    const authTag = cipher.getAuthTag().toString('hex');
    return `${iv.toString('hex')}:${authTag}:${encrypted}`;
  }

  decrypt(ciphertext: string): string {
    if (!ciphertext || !ciphertext.includes(':')) return ciphertext;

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

        result[key] = isSensitive && !val.startsWith('enc:')
          ? `enc:${this.encrypt(val)}`
          : val;
      } else {
        result[key] = val;
      }
    }
    return result;
  }

  decryptRecordValues(values: Record<string, any>): Record<string, any> {
    if (!values) return {};
    const result: Record<string, any> = {};

    for (const [key, val] of Object.entries(values)) {
      if (typeof val === 'string' && val.startsWith('enc:')) {
        try {
          result[key] = this.decrypt(val.replace('enc:', ''));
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
