import { apiErrorSchema, type ApiErrorBody } from '@monostack-kit/schemas';

import { API_ERROR_NAMES } from './api.constants.js';
import type { ApiErrorInit } from './api.types.js';

export class ApiError extends Error {
  readonly status: number;
  readonly error: string;
  readonly errorCode?: string;
  // Only ever what the API sent. Local failures go on `cause`.
  readonly ctx: ApiErrorBody['ctx'];

  constructor({ status, error, errorCode, message, ctx, cause }: ApiErrorInit) {
    super(message, { cause });
    this.name = 'ApiError';
    this.status = status;
    this.error = error;
    this.errorCode = errorCode;
    this.ctx = ctx;
  }

  static fromResponse(status: number, statusText: string, body: unknown): ApiError {
    const parsed = apiErrorSchema.safeParse(body);

    if (!parsed.success) {
      return new ApiError({
        status,
        error: statusText || API_ERROR_NAMES.HTTP,
        message: `Request failed with status ${status}.`,
      });
    }

    return new ApiError({
      status,
      error: parsed.data.error,
      errorCode: parsed.data.errorCode,
      message: parsed.data.message,
      ctx: parsed.data.ctx,
    });
  }
}
