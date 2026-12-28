import { ApiProperty } from '@nestjs/swagger';
import { ErrorCode } from '../../common/error-code';

class EncryptedDataDto {
  @ApiProperty({ description: 'AES key encrypted with the RSA public key (base64)' })
  data1: string;

  @ApiProperty({ description: 'Payload encrypted with the AES key (base64)' })
  data2: string;
}

class DecryptedDataDto {
  @ApiProperty()
  payload: string;
}

export class EncryptResponseDto {
  @ApiProperty({ example: true })
  successful: boolean;

  @ApiProperty({ example: '' })
  error_code: string;

  @ApiProperty({ type: EncryptedDataDto, nullable: true })
  data: EncryptedDataDto | null;
}

export class DecryptResponseDto {
  @ApiProperty({ example: true })
  successful: boolean;

  @ApiProperty({ example: '' })
  error_code: string;

  @ApiProperty({ type: DecryptedDataDto, nullable: true })
  data: DecryptedDataDto | null;
}

export class ErrorResponseDto {
  @ApiProperty({ example: false })
  successful: boolean;

  @ApiProperty({ example: ErrorCode.VALIDATION_ERROR })
  error_code: string;

  @ApiProperty({ type: 'null', example: null })
  data: null;
}
