import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class EncryptRequestDto {
  @ApiProperty({ minLength: 0, maxLength: 2000, example: 'hello world' })
  @IsString()
  @MaxLength(2000)
  payload: string;
}

export class DecryptRequestDto {
  @ApiProperty({ description: 'data1 from /get-encrypt-data' })
  @IsString()
  @IsNotEmpty()
  data1: string;

  @ApiProperty({ description: 'data2 from /get-encrypt-data' })
  @IsString()
  @IsNotEmpty()
  data2: string;
}
