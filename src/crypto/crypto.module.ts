import { Module } from '@nestjs/common';
import { CryptoController } from './crypto.controller';
import { CryptoService } from './crypto.service';
import { loadRsaKeys, RSA_KEYS } from './rsa-keys';

@Module({
  controllers: [CryptoController],
  providers: [CryptoService, { provide: RSA_KEYS, useFactory: loadRsaKeys }],
})
export class CryptoModule {}
