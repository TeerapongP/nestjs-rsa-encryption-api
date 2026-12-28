import { Inject, Injectable } from '@nestjs/common';
import {
  constants,
  createCipheriv,
  createDecipheriv,
  privateDecrypt,
  publicEncrypt,
  randomBytes,
} from 'node:crypto';
import { DecryptFailedException } from './decrypt-failed.exception';
import { RSA_KEYS, type RsaKeys } from './rsa-keys';

const ALGORITHM = 'aes-256-gcm';
const KEY_BYTES = 32;
const IV_BYTES = 12;
const TAG_BYTES = 16;
const OAEP = { padding: constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha256' };

export interface EncryptedData {
  /** AES key encrypted with the RSA public key, base64. */
  data1: string;
  /** IV + auth tag + ciphertext, base64. */
  data2: string;
}

@Injectable()
export class CryptoService {
  constructor(@Inject(RSA_KEYS) private readonly keys: RsaKeys) {}

  encrypt(payload: string): EncryptedData {
    // A new key and IV for every request, so equal payloads never look alike.
    const aesKey = randomBytes(KEY_BYTES);
    const iv = randomBytes(IV_BYTES);

    const cipher = createCipheriv(ALGORITHM, aesKey, iv);
    const ciphertext = Buffer.concat([cipher.update(payload, 'utf8'), cipher.final()]);

    return {
      data1: publicEncrypt({ key: this.keys.publicKey, ...OAEP }, aesKey).toString('base64'),
      data2: Buffer.concat([iv, cipher.getAuthTag(), ciphertext]).toString('base64'),
    };
  }

  decrypt({ data1, data2 }: EncryptedData): string {
    try {
      const aesKey = privateDecrypt(
        { key: this.keys.privateKey, ...OAEP },
        Buffer.from(data1, 'base64'),
      );
      const raw = Buffer.from(data2, 'base64');
      const iv = raw.subarray(0, IV_BYTES);
      const tag = raw.subarray(IV_BYTES, IV_BYTES + TAG_BYTES);
      const ciphertext = raw.subarray(IV_BYTES + TAG_BYTES);

      const decipher = createDecipheriv(ALGORITHM, aesKey, iv, { authTagLength: TAG_BYTES });
      decipher.setAuthTag(tag);
      return Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString('utf8');
    } catch {
      // One generic error: do not tell the caller which step failed.
      throw new DecryptFailedException();
    }
  }
}
