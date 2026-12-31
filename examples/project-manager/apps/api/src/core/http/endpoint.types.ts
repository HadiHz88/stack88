import type { VERSION_NEUTRAL } from '@nestjs/common';

export type EndpointDocs = {
  summary: string;
  response: string;
};

type EndpointHandler<TResponse> = (...args: never[]) => TResponse | Promise<TResponse>;

export type EndpointDecorator<TResponse> = <T extends EndpointHandler<TResponse>>(
  target: object,
  key: string | symbol,
  descriptor: TypedPropertyDescriptor<T>,
) => void;

export type VersionedPath = {
  version: string | typeof VERSION_NEUTRAL;
  path: string;
};
