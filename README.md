# NestJS RSA Encryption API

An HTTP API that encrypts and decrypts text with AES-256-GCM and RSA-OAEP.

## Start the service

Requires Node.js 20 or later.

```bash
npm ci
npm run keys:generate
npm run build
npm run start:prod
```

- API: http://localhost:3000
- Swagger: http://localhost:3000/api-docs

`keys:generate` creates a local RSA-2048 key pair in `keys/`, which git ignores.
To use a pair from https://cryptotools.net/rsagen instead, save it as
`keys/public.pem` and `keys/private.pem`.

| Variable | Default |
| --- | --- |
| `PORT` | `3000` |
| `RSA_PUBLIC_KEY_PATH` | `keys/public.pem` |
| `RSA_PRIVATE_KEY_PATH` | `keys/private.pem` |

## Run the tests

```bash
npm test
npm run test:cov
```

## Endpoints

```bash
curl -X POST http://localhost:3000/get-encrypt-data \
  -H 'Content-Type: application/json' \
  -d '{"payload":"hello world"}'

curl -X POST http://localhost:3000/get-decrypt-data \
  -H 'Content-Type: application/json' \
  -d '{"data1":"...","data2":"..."}'
```

Every response has the shape `{ successful, error_code, data }`.
`error_code` is an empty string on success.

| `error_code` | HTTP | Meaning |
| --- | --- | --- |
| `VALIDATION_ERROR` | 400 | The body is missing a field or a value is invalid |
| `DECRYPT_FAILED` | 400 | The data was changed or was encrypted for another key |
| `REQUEST_ERROR` | 4xx | Another request problem, such as an unknown path |
| `INTERNAL_ERROR` | 500 | Unexpected server error |

## How it works

RSA-2048 with OAEP/SHA-256 can encrypt at most 190 bytes, which is less than a
2000-character payload. The API therefore uses hybrid encryption:

1. Create a random AES-256 key and IV for each request.
2. Encrypt the payload with AES-256-GCM. `data2` is the IV, auth tag and ciphertext.
3. Encrypt the AES key with the RSA public key. The result is `data1`.

Decryption uses the RSA private key to recover the AES key, then decrypts `data2`.
GCM also detects any change to the data.
