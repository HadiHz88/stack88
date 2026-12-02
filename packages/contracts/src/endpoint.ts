import type { z } from 'zod';

export type HttpMethod = 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';

export type EndpointContract<
  TMethod extends HttpMethod = HttpMethod,
  TPath extends string = string,
  TResponse extends z.ZodType = z.ZodType,
  TBody extends z.ZodType | undefined = z.ZodType | undefined,
  TQuery extends z.ZodType | undefined = z.ZodType | undefined,
  TParams extends z.ZodType | undefined = z.ZodType | undefined,
> = {
  readonly method: TMethod;
  readonly path: TPath;
  readonly response: TResponse;
  readonly body?: TBody;
  readonly query?: TQuery;
  readonly params?: TParams;
};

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

type InferOptionalInput<T> = [NonNullable<T>] extends [never]
  ? never
  : NonNullable<T> extends z.ZodType
    ? z.input<NonNullable<T>>
    : never;

export type EndpointResponse<T extends EndpointContract> = z.infer<T['response']>;

export type EndpointBody<T extends EndpointContract> = InferOptionalInput<T['body']>;

export type EndpointQuery<T extends EndpointContract> = InferOptionalInput<T['query']>;

export type EndpointParams<T extends EndpointContract> = InferOptionalInput<T['params']>;

export function resolvePath(
  path: string,
  params?: Record<string, string | number>,
  query?: Record<string, string | number | boolean | undefined>,
): string {
  const withParams = path.replaceAll(/:([A-Za-z0-9_]+)/g, (_match, key: string) => {
    const value = params?.[key];
    if (value === undefined) {
      throw new Error(`Missing path parameter "${key}" for "${path}"`);
    }
    return encodeURIComponent(String(value));
  });

  if (!query) {
    return withParams;
  }

  const entries = Object.entries(query)
    .filter((entry): entry is [string, string | number | boolean] => entry[1] !== undefined)
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`);

  return entries.length > 0 ? `${withParams}?${entries.join('&')}` : withParams;
}
