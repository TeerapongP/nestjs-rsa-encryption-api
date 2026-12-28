import { generateKeyPairSync } from 'node:crypto';
import type { RsaKeys } from '../src/crypto/rsa-keys';

/** Throwaway keys, so tests need no key files. */
export function createTestKeys(): RsaKeys {
  return generateKeyPairSync('rsa', {
    modulusLength: 2048,
    publicKeyEncoding: { type: 'spki', format: 'pem' },
    privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
  });
}
