import { createParamDecorator, SetMetadata, type ExecutionContext } from '@nestjs/common';

import type { RequestWithSession } from './auth.types.js';

export const IS_PUBLIC_KEY = 'isPublic';

export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);

export const Session = createParamDecorator((_data: unknown, context: ExecutionContext) => {
  const request = context.switchToHttp().getRequest<RequestWithSession>();

  return request.session;
});
