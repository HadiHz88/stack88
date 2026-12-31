import { apiErrorSchema, type ApiErrorBody } from '@project-manager/schemas';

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
  // Finds the call in the API's logs. Missing when the API never answered.
  readonly requestId?: string;

  constructor({
    status,
    error,
    errorCode,
    message,
    ctx,
    sentByApi = false,
    requestId,
    cause,
  }: ApiErrorInit) {
    super(message, { cause });
    this.name = 'ApiError';
    this.status = status;
    this.error = error;
    this.errorCode = errorCode;
    this.ctx = ctx;
    this.sentByApi = sentByApi;
    this.requestId = requestId;
  }

  static fromResponse(
    status: number,
    statusText: string,
    body: unknown,
    requestId?: string,
  ): ApiError {
    const parsed = apiErrorSchema.safeParse(body);

    if (!parsed.success) {
      return new ApiError({
        status,
        error: statusText || API_ERROR_NAMES.HTTP,
        message: `Request failed with status ${status}.`,
        requestId,
      });
    }

    return new ApiError({
      status,
      error: parsed.data.error,
      errorCode: parsed.data.errorCode,
      message: parsed.data.message,
      ctx: parsed.data.ctx,
      sentByApi: true,
      requestId,
    });
  }
}
