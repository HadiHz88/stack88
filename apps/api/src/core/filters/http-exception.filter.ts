import { STATUS_CODES } from 'node:http';
import {
  Catch,
  HttpException,
  HttpStatus,
  Logger,
  type ArgumentsHost,
  type ExceptionFilter,
} from '@nestjs/common';
import type { NodeResponse } from '@nestjs/platform-node';

import type { ApiErrorBody } from '@monostack-kit/schemas';

type ExceptionBody = string | Record<string, unknown> | undefined;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function getReasonPhrase(statusCode: number): string {
  return STATUS_CODES[statusCode] ?? 'Error';
}

function getNormalizedMessage(body: ExceptionBody, statusCode: number): string {
  if (typeof body === 'string' && body.trim().length > 0) {
    return body;
  }

  if (isRecord(body)) {
    if (typeof body.message === 'string') {
      return body.message;
    }

    if (Array.isArray(body.message)) {
      const firstStringMessage = body.message.find(
        (message: unknown): message is string => typeof message === 'string',
      );

      if (firstStringMessage) {
        return firstStringMessage;
      }
    }
  }

  return getReasonPhrase(statusCode);
}

function getErrorCode(exception: HttpException, body: ExceptionBody): string | undefined {
  if (typeof exception.errorCode === 'string' && exception.errorCode.length > 0) {
    return exception.errorCode;
  }

  if (isRecord(body) && typeof body.errorCode === 'string' && body.errorCode.length > 0) {
    return body.errorCode;
  }

  return undefined;
}

function getErrorContext(body: ExceptionBody): Record<string, unknown> | undefined {
  if (!isRecord(body)) {
    return undefined;
  }

  return isRecord(body.ctx) ? body.ctx : undefined;
}

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<NodeResponse>();

    if (exception instanceof HttpException) {
      const statusCode = exception.getStatus();
      const raw = exception.getResponse();
      const body: ExceptionBody = typeof raw === 'string' || isRecord(raw) ? raw : undefined;

      // Terminus 503 health check failures carry their own structured report.
      if (
        statusCode === HttpStatus.SERVICE_UNAVAILABLE &&
        isRecord(body) &&
        body.status === 'error' &&
        isRecord(body.details)
      ) {
        response.status(statusCode).json(body);
        return;
      }

      const errorCode = getErrorCode(exception, body);
      const ctx = getErrorContext(body);

      const envelope: ApiErrorBody = {
        statusCode,
        error:
          isRecord(body) && typeof body.error === 'string'
            ? body.error
            : getReasonPhrase(statusCode),
        ...(errorCode ? { errorCode } : {}),
        message: getNormalizedMessage(body, statusCode),
        ...(ctx ? { ctx } : {}),
      };

      response.status(statusCode).json(envelope);

      return;
    }

    if (exception instanceof Error) {
      this.logger.error(exception.message, exception.stack);
    } else {
      this.logger.error('Unhandled exception', JSON.stringify(exception));
    }

    const envelope: Omit<ApiErrorBody, 'ctx'> = {
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      error: getReasonPhrase(HttpStatus.INTERNAL_SERVER_ERROR),
      message: 'Internal server error',
    };

    response.status(HttpStatus.INTERNAL_SERVER_ERROR).json(envelope);
  }
}
