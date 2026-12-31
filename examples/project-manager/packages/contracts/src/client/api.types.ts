import type { z } from 'zod';

import type { ApiErrorBody } from '@project-manager/schemas';

import type {
  EndpointBody,
  EndpointContract,
  EndpointParams,
  EndpointQuery,
  EndpointResponse,
  HttpMethod,
} from '../endpoint.types.js';

export type ApiErrorInit = {
  status: number;
  error: string;
  errorCode?: string;
  message: string;
  ctx?: ApiErrorBody['ctx'];
  sentByApi?: boolean;
  requestId?: string;
  cause?: unknown;
};

export type ApiClientConfig = {
  baseUrl: string;
  credentials?: RequestCredentials;
  getLocale?: () => string;
  getHeaders?: () => Record<string, string> | Promise<Record<string, string>>;
  timeoutMs?: number;
};

export type RequestDeadline = {
  signal: AbortSignal;
  hasTimedOut: () => boolean;
  clear: () => void;
};

export type ApiFetchOptions<TSchema extends z.ZodType = z.ZodType> = {
  schema: TSchema;
  method?: HttpMethod;
  body?: unknown;
  headers?: Record<string, string>;
  signal?: AbortSignal;
};

// The query a call cannot leave out: one whose schema has a field with no default.
type RequiredQuery<T extends EndpointContract> =
  Record<never, never> extends EndpointQuery<T> ? never : EndpointQuery<T>;

export type CallEndpointOptions<T extends EndpointContract> = {
  headers?: Record<string, string>;
  signal?: AbortSignal;
} & ([EndpointBody<T>] extends [never] ? { body?: never } : { body: EndpointBody<T> }) &
  ([EndpointQuery<T>] extends [never]
    ? { query?: never }
    : [RequiredQuery<T>] extends [never]
      ? { query?: EndpointQuery<T> }
      : { query: EndpointQuery<T> }) &
  ([EndpointParams<T>] extends [never] ? { params?: never } : { params: EndpointParams<T> });

// The options become a required argument once the endpoint declares a body, path params or a
// required query field, so leaving them out fails to compile instead of sending an empty request.
export type CallEndpointArgs<T extends EndpointContract> = [
  EndpointBody<T> | EndpointParams<T> | RequiredQuery<T>,
] extends [never]
  ? [options?: CallEndpointOptions<T>]
  : [options: CallEndpointOptions<T>];

export type ApiClient = {
  apiFetch: <TSchema extends z.ZodType>(
    path: string,
    options: ApiFetchOptions<TSchema>,
  ) => Promise<z.infer<TSchema>>;
  callEndpoint: <T extends EndpointContract>(
    endpoint: T,
    ...args: CallEndpointArgs<T>
  ) => Promise<EndpointResponse<T>>;
};
