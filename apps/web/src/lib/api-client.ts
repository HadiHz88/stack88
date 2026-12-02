import { z } from 'zod';

import {
  resolvePath,
  type EndpointBody,
  type EndpointContract,
  type EndpointParams,
  type EndpointQuery,
  type EndpointResponse,
  type HttpMethod,
} from '@monostack-kit/contracts';
import { apiErrorSchema, type ApiErrorBody } from '@monostack-kit/schemas';

import { env } from './env';
import { getLocale } from './i18n';

type ApiErrorInit = {
  status: number;
  error: string;
  errorCode?: string;
  message: string;
  ctx?: ApiErrorBody['ctx'];
  cause?: unknown;
};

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
        error: statusText || 'HttpError',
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

type RequestOptions<T> = {
  schema: z.ZodType<T>;
  method?: HttpMethod;
  body?: unknown;
  signal?: AbortSignal;
};

export async function apiFetch<T>(path: string, options: RequestOptions<T>): Promise<T> {
  const { schema, method = 'GET', body, signal } = options;

  let response: Response;

  try {
    const headers: Record<string, string> = {
      'accept-language': getLocale(),
      ...(body === undefined ? {} : { 'content-type': 'application/json' }),
    };

    response = await fetch(`${env.VITE_API_URL}${path}`, {
      method,
      signal,
      // Session cookies are set by the API on another origin.
      credentials: 'include',
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (cause) {
    throw new ApiError({
      status: 0,
      error: 'NetworkError',
      message: 'The API could not be reached.',
      cause,
    });
  }

  const payload =
    response.status === 204 ? undefined : await response.json().catch(() => undefined);

  if (!response.ok) {
    throw ApiError.fromResponse(response.status, response.statusText, payload);
  }

  const parsed = schema.safeParse(payload);

  if (!parsed.success) {
    throw new ApiError({
      status: response.status,
      error: 'InvalidResponse',
      message: `The API response for ${path} did not match the expected shape.`,
      cause: parsed.error,
    });
  }

  return parsed.data;
}

type CallEndpointOptions<T extends EndpointContract> = {
  signal?: AbortSignal;
} & ([EndpointBody<T>] extends [never] ? { body?: never } : { body: EndpointBody<T> }) &
  ([EndpointQuery<T>] extends [never] ? { query?: never } : { query?: EndpointQuery<T> }) &
  ([EndpointParams<T>] extends [never] ? { params?: never } : { params: EndpointParams<T> });

export function callEndpoint<T extends EndpointContract>(
  endpoint: T,
  options?: CallEndpointOptions<T>,
): Promise<EndpointResponse<T>> {
  const path = resolvePath(
    endpoint.path,
    options?.params as Record<string, string | number> | undefined,
    options?.query as Record<string, string | number | boolean | undefined> | undefined,
  );

  return apiFetch(path, {
    method: endpoint.method,
    schema: endpoint.response as z.ZodType<EndpointResponse<T>>,
    body: options?.body,
    signal: options?.signal,
  });
}
