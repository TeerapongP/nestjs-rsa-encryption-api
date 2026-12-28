import { CryptoService } from '../src/crypto/crypto.service';
import { DecryptFailedException } from '../src/crypto/decrypt-failed.exception';
import { createTestKeys } from './test-keys';

describe('CryptoService', () => {
  const service = new CryptoService(createTestKeys());

  it.each([
    ['empty text', ''],
    ['English text', 'hello world'],
    ['Thai text and emoji', 'สวัสดีครับ 🔐'],
    ['2000 characters', 'ก'.repeat(2000)],
  ])('decrypts back to the original: %s', (_name, payload) => {
    expect(service.decrypt(service.encrypt(payload))).toBe(payload);
  });

  it('gives different output for the same payload', () => {
    const first = service.encrypt('same');
    const second = service.encrypt('same');
    expect(first.data1).not.toBe(second.data1);
    expect(first.data2).not.toBe(second.data2);
  });

  it('rejects data2 that was changed', () => {
    const encrypted = service.encrypt('secret');
    const bytes = Buffer.from(encrypted.data2, 'base64');
    bytes[bytes.length - 1] ^= 1;
    expect(() => service.decrypt({ ...encrypted, data2: bytes.toString('base64') })).toThrow(
      DecryptFailedException,
    );
  });

  it('rejects data1 that belongs to another message', () => {
    const { data1 } = service.encrypt('one');
    const { data2 } = service.encrypt('two');
    expect(() => service.decrypt({ data1, data2 })).toThrow(DecryptFailedException);
  });

  it('rejects data encrypted for another key pair', () => {
    const other = new CryptoService(createTestKeys());
    expect(() => service.decrypt(other.encrypt('secret'))).toThrow(DecryptFailedException);
  });
});
