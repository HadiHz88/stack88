import type { z } from 'zod';

import type { EndpointContract, HttpMethod } from './endpoint.types.js';

export function defineEndpoint<
  const TMethod extends HttpMethod,
  const TPath extends string,
  TResponse extends z.ZodType,
  TBody extends z.ZodType | undefined = undefined,
  TQuery extends z.ZodType | undefined = undefined,
  TParams extends z.ZodType | undefined = undefined,
>(
  definition: EndpointContract<TMethod, TPath, TResponse, TBody, TQuery, TParams>,
): EndpointContract<TMethod, TPath, TResponse, TBody, TQuery, TParams> {
  return Object.freeze(definition);
}
