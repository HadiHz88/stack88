import type { z } from 'zod';

import type { EndpointContract } from '../endpoint.types.js';
import { resolvePath } from '../endpoint.utils.js';
import { API_ERROR_NAMES, HTTP_STATUS_NO_CONTENT } from './api.constants.js';
import { ApiError } from './api.error.js';
import type { ApiClientConfig, ApiFetchOptions, CallEndpointOptions } from './api.types.js';

export async function buildRequestHeaders(
  config: ApiClientConfig,
  hasBody: boolean,
  extraHeaders?: Record<string, string>,
): Promise<Record<string, string>> {
  return {
    ...(await config.getHeaders?.()),
    ...(config.getLocale ? { 'accept-language': config.getLocale() } : {}),
    ...(hasBody ? { 'content-type': 'application/json' } : {}),
    ...extraHeaders,
  };
}

export async function readResponsePayload(response: Response): Promise<unknown> {
  if (response.status === HTTP_STATUS_NO_CONTENT) {
    return undefined;
  }

  // Read apart from the parsing: a body that stops arriving is a failed request, not a bad payload.
  const text = await response.text();

  try {
    return JSON.parse(text) as unknown;
  } catch {
    return undefined;
  }
}

export function parseResponsePayload<TSchema extends z.ZodType>(
  schema: TSchema,
  payload: unknown,
  { path, status, requestId }: { path: string; status: number; requestId?: string },
): z.infer<TSchema> {
  const parsed = schema.safeParse(payload);

  if (!parsed.success) {
    throw new ApiError({
      status,
      error: API_ERROR_NAMES.INVALID_RESPONSE,
      message: `The API response for ${path} did not match the expected shape.`,
      requestId,
      cause: parsed.error,
    });
  }

  return parsed.data;
}

function toPathParams(value: unknown): Record<string, string | number> | undefined {
  if (typeof value !== 'object' || value === null) {
    return undefined;
  }

  const out: Record<string, string | number> = {};
  for (const [key, entry] of Object.entries(value) as [string, unknown][]) {
    if (typeof entry === 'string' || typeof entry === 'number') {
      out[key] = entry;
    }
  }
  return out;
}

function toQueryParams(
  path: string,
  value: unknown,
): Record<string, string | number | boolean | undefined> | undefined {
  if (typeof value !== 'object' || value === null) {
    return undefined;
  }

  const out: Record<string, string | number | boolean | undefined> = {};
  for (const [key, entry] of Object.entries(value) as [string, unknown][]) {
    if (
      typeof entry !== 'string' &&
      typeof entry !== 'number' &&
      typeof entry !== 'boolean' &&
      entry !== undefined
    ) {
      throw new Error(
        `Query parameter "${key}" for "${path}" must be a string, a number or a boolean`,
      );
    }
    out[key] = entry;
  }
  return out;
}

export function resolveEndpointCall<T extends EndpointContract>(
  endpoint: T,
  options?: CallEndpointOptions<T>,
): { path: string; fetchOptions: ApiFetchOptions<T['response']> } {
  const path = resolvePath(
    endpoint.path,
    toPathParams(options?.params),
    toQueryParams(endpoint.path, options?.query),
  );

  return {
    path,
    fetchOptions: {
      method: endpoint.method,
      schema: endpoint.response,
      body: options?.body,
      headers: options?.headers,
      signal: options?.signal,
    },
  };
}
