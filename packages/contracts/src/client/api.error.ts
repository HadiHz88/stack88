import { apiErrorSchema, type ApiErrorBody } from '@stack88/schemas';

import { API_ERROR_NAMES } from './api.constants.js';
import type { ApiErrorInit } from './api.types.js';

export class ApiError extends Error {
  readonly status: number;
  readonly error: string;
  readonly errorCode?: string;
  // Only ever what the API sent. Local failures go on `cause`.
  readonly ctx: ApiErrorBody['ctx'];
  // True when `message` is the API's, written in the language the client asked for. Otherwise it
  // is this client's own English, which is for logs: show the app's translated copy instead.
  readonly sentByApi: boolean;

  constructor({ status, error, errorCode, message, ctx, sentByApi = false, cause }: ApiErrorInit) {
    super(message, { cause });
    this.name = 'ApiError';
    this.status = status;
    this.error = error;
    this.errorCode = errorCode;
    this.ctx = ctx;
    this.sentByApi = sentByApi;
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
      sentByApi: true,
    });
  }
}
