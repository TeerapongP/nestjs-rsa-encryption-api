import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { ApiBadRequestResponse, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ErrorCode } from '../common/error-code';
import { CryptoService } from './crypto.service';
import { DecryptRequestDto, EncryptRequestDto } from './dto/request.dto';
import { DecryptResponseDto, EncryptResponseDto, ErrorResponseDto } from './dto/response.dto';

@ApiTags('crypto')
@ApiBadRequestResponse({ type: ErrorResponseDto })
@Controller()
export class CryptoController {
  constructor(private readonly cryptoService: CryptoService) {}

  @Post('get-encrypt-data')
  @HttpCode(200)
  @ApiOperation({ summary: 'Encrypt a payload' })
  @ApiOkResponse({ type: EncryptResponseDto })
  encrypt(@Body() body: EncryptRequestDto): EncryptResponseDto {
    return {
      successful: true,
      error_code: ErrorCode.NONE,
      data: this.cryptoService.encrypt(body.payload),
    };
  }

  @Post('get-decrypt-data')
  @HttpCode(200)
  @ApiOperation({ summary: 'Decrypt data1 and data2 back to the payload' })
  @ApiOkResponse({ type: DecryptResponseDto })
  decrypt(@Body() body: DecryptRequestDto): DecryptResponseDto {
    return {
      successful: true,
      error_code: ErrorCode.NONE,
      data: { payload: this.cryptoService.decrypt(body) },
    };
  }
}
