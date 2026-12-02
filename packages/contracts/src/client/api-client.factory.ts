import type { z } from 'zod';

import type { EndpointContract, EndpointResponse } from '../endpoint.types.js';
import {
  buildRequestHeaders,
  parseResponsePayload,
  readResponsePayload,
  resolveEndpointCall,
} from './api-client.utils.js';
import { API_ERROR_NAMES } from './api.constants.js';
import { ApiError } from './api.error.js';
import type {
  ApiClient,
  ApiClientConfig,
  ApiFetchOptions,
  CallEndpointOptions,
} from './api.types.js';

export function createApiClient(config: ApiClientConfig): ApiClient {
  async function apiFetch<TSchema extends z.ZodType>(
    path: string,
    options: ApiFetchOptions<TSchema>,
  ): Promise<z.infer<TSchema>> {
    const { schema, method = 'GET', body, headers, signal } = options;

    let response: Response;

    try {
      response = await fetch(`${config.baseUrl}${path}`, {
        method,
        signal,
        credentials: config.credentials,
        headers: buildRequestHeaders(config, body !== undefined, headers),
        body: body === undefined ? undefined : JSON.stringify(body),
      });
    } catch (cause) {
      throw new ApiError({
        status: 0,
        error: API_ERROR_NAMES.NETWORK,
        message: 'The API could not be reached.',
        cause,
      });
    }

    const payload = await readResponsePayload(response);

    if (!response.ok) {
      throw ApiError.fromResponse(response.status, response.statusText, payload);
    }

    return parseResponsePayload(path, response.status, schema, payload);
  }

  function callEndpoint<T extends EndpointContract>(
    endpoint: T,
    options?: CallEndpointOptions<T>,
  ): Promise<EndpointResponse<T>> {
    const { path, fetchOptions } = resolveEndpointCall(endpoint, options);
    return apiFetch(path, fetchOptions);
  }

  return { apiFetch, callEndpoint };
}
