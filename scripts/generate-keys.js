// Creates a local RSA-2048 key pair in ./keys (ignored by git).
const { generateKeyPairSync } = require('node:crypto');
const { existsSync, mkdirSync, writeFileSync } = require('node:fs');

if (existsSync('keys/private.pem') || existsSync('keys/public.pem')) {
  console.log('Keys already exist in ./keys, nothing was changed.');
  process.exit(0);
}

const { publicKey, privateKey } = generateKeyPairSync('rsa', {
  modulusLength: 2048,
  publicKeyEncoding: { type: 'spki', format: 'pem' },
  privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
});

mkdirSync('keys', { recursive: true });
writeFileSync('keys/public.pem', publicKey);
writeFileSync('keys/private.pem', privateKey, { mode: 0o600 });
console.log('Created keys/public.pem and keys/private.pem');
