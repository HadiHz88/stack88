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
  readonly status?: number;
  readonly body?: TBody;
  readonly query?: TQuery;
  readonly params?: TParams;
};

type InferOptionalInput<T> = [NonNullable<T>] extends [never]
  ? never
  : NonNullable<T> extends z.ZodType
    ? z.input<NonNullable<T>>
    : never;

export type EndpointResponse<T extends EndpointContract> = z.infer<T['response']>;

export type EndpointBody<T extends EndpointContract> = InferOptionalInput<T['body']>;

export type EndpointQuery<T extends EndpointContract> = InferOptionalInput<T['query']>;

export type EndpointParams<T extends EndpointContract> = InferOptionalInput<T['params']>;
