import {
  Catch,
  HttpException,
  HttpStatus,
  Logger,
  type ArgumentsHost,
  type ExceptionFilter,
} from '@nestjs/common';
import type { NodeResponse } from '@nestjs/platform-node';

import {
  buildHttpErrorEnvelope,
  buildInternalErrorEnvelope,
  formatUnknownException,
  isTerminusHealthPayload,
  normalizeExceptionBody,
} from './http-exception.utils.js';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<NodeResponse>();

    if (exception instanceof HttpException) {
      const statusCode = exception.getStatus();
      const body = normalizeExceptionBody(exception.getResponse());

      if (isTerminusHealthPayload(statusCode, body)) {
        response.status(statusCode).json(body);
        return;
      }

      response.status(statusCode).json(buildHttpErrorEnvelope(exception, body, statusCode));
      return;
    }

    if (exception instanceof Error) {
      this.logger.error(exception.message, exception.stack);
    } else {
      this.logger.error('Unhandled exception', formatUnknownException(exception));
    }

    response.status(HttpStatus.INTERNAL_SERVER_ERROR).json(buildInternalErrorEnvelope());
  }
}
