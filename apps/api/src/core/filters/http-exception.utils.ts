import { STATUS_CODES } from 'node:http';
import { HttpStatus, type HttpException } from '@nestjs/common';

import { ERROR_CODES, type ApiErrorBody, type ErrorCode } from '@monostack-kit/schemas';

import { DEFAULT_ERROR_LABEL, STATUS_ERROR_CODES } from './http-exception.constants.js';
import type {
  ErrorMessageKey,
  ErrorMessageOverride,
  ExceptionBody,
} from './http-exception.types.js';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isErrorCode(value: string | undefined): value is ErrorCode {
  return Object.values<string | undefined>(ERROR_CODES).includes(value);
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

export function getErrorCode(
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

export function getErrorMessageKey(
  errorCode: string | undefined,
  statusCode: number,
): ErrorMessageKey {
  if (isErrorCode(errorCode)) {
    return `errors.codes.${errorCode}`;
  }

  return statusCode >= HttpStatus.INTERNAL_SERVER_ERROR
    ? `errors.codes.${ERROR_CODES.INTERNAL_ERROR}`
    : `errors.codes.${ERROR_CODES.BAD_REQUEST}`;
}

export function getErrorMessageOverride(body: ExceptionBody): ErrorMessageOverride | undefined {
  if (!isRecord(body) || typeof body['i18nKey'] !== 'string') {
    return undefined;
  }

  const args = body['args'];
  return { i18nKey: body['i18nKey'], ...(isRecord(args) ? { args } : {}) };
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
  body: ExceptionBody,
  statusCode: number,
  errorCode: string | undefined,
  message: string,
): ApiErrorBody {
  const ctx = getErrorContext(body);

  return {
    statusCode,
    error:
      isRecord(body) && typeof body['error'] === 'string'
        ? body['error']
        : getReasonPhrase(statusCode),
    ...(errorCode ? { errorCode } : {}),
    message,
    ...(ctx ? { ctx } : {}),
  };
}

export function buildInternalErrorEnvelope(message: string): Omit<ApiErrorBody, 'ctx'> {
  return {
    statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
    error: getReasonPhrase(HttpStatus.INTERNAL_SERVER_ERROR),
    errorCode: ERROR_CODES.INTERNAL_ERROR,
    message,
  };
}
