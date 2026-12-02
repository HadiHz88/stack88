import { STATUS_CODES } from 'node:http';
import { HttpStatus, type HttpException } from '@nestjs/common';

import { ERROR_CODES, type ApiErrorBody } from '@monostack-kit/schemas';

import {
  DEFAULT_ERROR_LABEL,
  INTERNAL_SERVER_ERROR_MESSAGE,
  STATUS_ERROR_CODES,
} from './http-exception.constants.js';
import type { ExceptionBody } from './http-exception.types.js';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function getReasonPhrase(statusCode: number): string {
  return STATUS_CODES[statusCode] ?? DEFAULT_ERROR_LABEL;
}

export function normalizeExceptionBody(raw: unknown): ExceptionBody {
  return typeof raw === 'string' || isRecord(raw) ? raw : undefined;
}

// Terminus 503 health check failures carry their own structured report.
export function isTerminusHealthPayload(
  statusCode: number,
  body: ExceptionBody,
): body is Record<string, unknown> {
  return (
    statusCode === HttpStatus.SERVICE_UNAVAILABLE &&
    isRecord(body) &&
    body['status'] === 'error' &&
    isRecord(body['details'])
  );
}

function getNormalizedMessage(body: ExceptionBody, statusCode: number): string {
  if (typeof body === 'string' && body.trim().length > 0) {
    return body;
  }

  if (isRecord(body)) {
    const rawMessage = body['message'];
    if (typeof rawMessage === 'string' && rawMessage.trim().length > 0) {
      return rawMessage;
    }

    if (Array.isArray(rawMessage)) {
      const firstStringMessage = rawMessage.find(
        (message: unknown): message is string =>
          typeof message === 'string' && message.trim().length > 0,
      );

      if (firstStringMessage) {
        return firstStringMessage;
      }
    }
  }

  return getReasonPhrase(statusCode);
}

function getErrorCode(
  exception: HttpException,
  body: ExceptionBody,
  statusCode: number,
): string | undefined {
  if (typeof exception.errorCode === 'string' && exception.errorCode.length > 0) {
    return exception.errorCode;
  }

  if (isRecord(body) && typeof body['errorCode'] === 'string' && body['errorCode'].length > 0) {
    return body['errorCode'];
  }

  return STATUS_ERROR_CODES[statusCode];
}

function getErrorContext(body: ExceptionBody): Record<string, unknown> | undefined {
  if (!isRecord(body)) {
    return undefined;
  }

  return isRecord(body['ctx']) ? body['ctx'] : undefined;
}

export function formatUnknownException(exception: unknown): string {
  try {
    const serialized: unknown = JSON.stringify(exception);
    return typeof serialized === 'string' ? serialized : String(exception);
  } catch {
    return String(exception);
  }
}

export function buildHttpErrorEnvelope(
  exception: HttpException,
  body: ExceptionBody,
  statusCode: number,
): ApiErrorBody {
  const errorCode = getErrorCode(exception, body, statusCode);
  const ctx = getErrorContext(body);

  return {
    statusCode,
    error:
      isRecord(body) && typeof body['error'] === 'string'
        ? body['error']
        : getReasonPhrase(statusCode),
    ...(errorCode ? { errorCode } : {}),
    message: getNormalizedMessage(body, statusCode),
    ...(ctx ? { ctx } : {}),
  };
}

export function buildInternalErrorEnvelope(): Omit<ApiErrorBody, 'ctx'> {
  return {
    statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
    error: getReasonPhrase(HttpStatus.INTERNAL_SERVER_ERROR),
    errorCode: ERROR_CODES.INTERNAL_ERROR,
    message: INTERNAL_SERVER_ERROR_MESSAGE,
  };
}
