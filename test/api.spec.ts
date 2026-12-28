import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/configure-app';
import { RSA_KEYS } from '../src/crypto/rsa-keys';
import { createTestKeys } from './test-keys';

describe('HTTP API', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const module = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(RSA_KEYS)
      .useValue(createTestKeys())
      .compile();
    app = module.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterAll(() => app.close());

  const post = (path: string, body: object) => request(app.getHttpServer()).post(path).send(body);

  it('encrypts and then decrypts a payload', async () => {
    const encrypted = await post('/get-encrypt-data', { payload: 'hello' }).expect(200);
    expect(encrypted.body).toEqual({
      successful: true,
      error_code: '',
      data: { data1: expect.any(String), data2: expect.any(String) },
    });

    const decrypted = await post('/get-decrypt-data', encrypted.body.data).expect(200);
    expect(decrypted.body).toEqual({
      successful: true,
      error_code: '',
      data: { payload: 'hello' },
    });
  });

  it.each([0, 2000])('accepts a payload of %i characters', async (length) => {
    await post('/get-encrypt-data', { payload: 'a'.repeat(length) }).expect(200);
  });

  it.each([
    ['missing payload', '/get-encrypt-data', {}],
    ['payload that is not a string', '/get-encrypt-data', { payload: 123 }],
    ['payload over 2000 characters', '/get-encrypt-data', { payload: 'a'.repeat(2001) }],
    ['missing data2', '/get-decrypt-data', { data1: 'abc' }],
  ])('returns VALIDATION_ERROR for %s', async (_name, path, body) => {
    const response = await post(path, body).expect(400);
    expect(response.body).toEqual({
      successful: false,
      error_code: 'VALIDATION_ERROR',
      data: null,
    });
  });

  it('returns DECRYPT_FAILED for invalid encrypted data', async () => {
    const response = await post('/get-decrypt-data', { data1: 'abc', data2: 'def' }).expect(400);
    expect(response.body).toEqual({ successful: false, error_code: 'DECRYPT_FAILED', data: null });
  });

  it('serves Swagger at /api-docs', async () => {
    await request(app.getHttpServer()).get('/api-docs').expect(200);
    const spec = await request(app.getHttpServer()).get('/api-docs-json').expect(200);
    expect(Object.keys(spec.body.paths)).toEqual(['/get-encrypt-data', '/get-decrypt-data']);
  });
});
