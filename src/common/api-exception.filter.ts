import { ArgumentsHost, Catch, ExceptionFilter, HttpException, Logger } from '@nestjs/common';
import type { Response } from 'express';
import { DecryptFailedException } from '../crypto/decrypt-failed.exception';
import { ErrorCode } from './error-code';

/** Turns every error into { successful, error_code, data }. */
@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(ApiExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const status = exception instanceof HttpException ? exception.getStatus() : 500;
    if (status >= 500) {
      this.logger.error(exception instanceof Error ? exception.stack : String(exception));
    }
    host.switchToHttp().getResponse<Response>().status(status).json({
      successful: false,
      error_code: this.toErrorCode(exception, status),
      data: null,
    });
  }

  private toErrorCode(exception: unknown, status: number): ErrorCode {
    if (exception instanceof DecryptFailedException) return ErrorCode.DECRYPT_FAILED;
    if (status === 400) return ErrorCode.VALIDATION_ERROR;
    return status < 500 ? ErrorCode.REQUEST_ERROR : ErrorCode.INTERNAL_ERROR;
  }
}
