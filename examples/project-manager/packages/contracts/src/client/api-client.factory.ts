import type { z } from 'zod';

import { REQUEST_ID_HEADER } from '@project-manager/schemas';

import type { EndpointContract, EndpointResponse } from '../endpoint.types.js';
import {
  buildRequestHeaders,
  parseResponsePayload,
  readResponsePayload,
  resolveEndpointCall,
} from './api-client.utils.js';
import { API_ERROR_NAMES, API_TIMEOUT_MS } from './api.constants.js';
import { ApiError } from './api.error.js';
import type { ApiClient, ApiClientConfig, ApiFetchOptions, CallEndpointArgs } from './api.types.js';
import { createRequestDeadline } from './request-deadline.factory.js';

export function createApiClient(config: ApiClientConfig): ApiClient {
  async function apiFetch<TSchema extends z.ZodType>(
    path: string,
    options: ApiFetchOptions<TSchema>,
  ): Promise<z.infer<TSchema>> {
    const { schema, method = 'GET', body, headers, signal } = options;
    const requestHeaders = await buildRequestHeaders(config, body !== undefined, headers);
    const deadline = createRequestDeadline(config.timeoutMs ?? API_TIMEOUT_MS, signal);

    let response: Response;
    let payload: unknown;

    try {
      response = await fetch(`${config.baseUrl}${path}`, {
        method,
        signal: deadline.signal,
        credentials: config.credentials,
        headers: requestHeaders,
        body: body === undefined ? undefined : JSON.stringify(body),
      });
      payload = await readResponsePayload(response);
    } catch (cause) {
      // The caller stopped the request, which is not a failure to report.
      if (signal?.aborted) {
        throw cause;
      }

      throw deadline.hasTimedOut()
        ? new ApiError({
            status: 0,
            error: API_ERROR_NAMES.TIMEOUT,
            message: 'The API took too long to answer.',
            cause,
          })
        : new ApiError({
            status: 0,
            error: API_ERROR_NAMES.NETWORK,
            message: 'The API could not be reached.',
            cause,
          });
    } finally {
      deadline.clear();
    }

    const requestId = response.headers.get(REQUEST_ID_HEADER) ?? undefined;

    if (!response.ok) {
      throw ApiError.fromResponse(response.status, response.statusText, payload, requestId);
    }

    return parseResponsePayload(schema, payload, { path, status: response.status, requestId });
  }

  function callEndpoint<T extends EndpointContract>(
    endpoint: T,
    ...[options]: CallEndpointArgs<T>
  ): Promise<EndpointResponse<T>> {
    const { path, fetchOptions } = resolveEndpointCall(endpoint, options);
    return apiFetch(path, fetchOptions);
  }

  return { apiFetch, callEndpoint };
}
