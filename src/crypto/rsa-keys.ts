import { readFileSync } from 'node:fs';

export const RSA_KEYS = Symbol('RSA_KEYS');

export interface RsaKeys {
  publicKey: string;
  privateKey: string;
}

export function loadRsaKeys(): RsaKeys {
  const read = (path: string): string => {
    try {
      return readFileSync(path, 'utf8');
    } catch {
      throw new Error(`Cannot read RSA key at "${path}". Run "npm run keys:generate" first.`);
    }
  };
  return {
    publicKey: read(process.env.RSA_PUBLIC_KEY_PATH ?? 'keys/public.pem'),
    privateKey: read(process.env.RSA_PRIVATE_KEY_PATH ?? 'keys/private.pem'),
  };
}
