import type { z } from 'zod';

import type { ApiErrorBody } from '@stack88/schemas';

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
  cause?: unknown;
};

export type ApiClientConfig = {
  baseUrl: string;
  credentials?: RequestCredentials;
  getLocale?: () => string;
  getHeaders?: () => Record<string, string>;
};

export type ApiFetchOptions<TSchema extends z.ZodType = z.ZodType> = {
  schema: TSchema;
  method?: HttpMethod;
  body?: unknown;
  headers?: Record<string, string>;
  signal?: AbortSignal;
};

export type CallEndpointOptions<T extends EndpointContract> = {
  headers?: Record<string, string>;
  signal?: AbortSignal;
} & ([EndpointBody<T>] extends [never] ? { body?: never } : { body: EndpointBody<T> }) &
  ([EndpointQuery<T>] extends [never] ? { query?: never } : { query?: EndpointQuery<T> }) &
  ([EndpointParams<T>] extends [never] ? { params?: never } : { params: EndpointParams<T> });

// The options become a required argument once the endpoint declares a body or path params, so
// leaving them out fails to compile instead of sending an empty request.
export type CallEndpointArgs<T extends EndpointContract, TExtra = unknown> = [
  EndpointBody<T> | EndpointParams<T>,
] extends [never]
  ? [options?: CallEndpointOptions<T> & TExtra]
  : [options: CallEndpointOptions<T> & TExtra];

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
