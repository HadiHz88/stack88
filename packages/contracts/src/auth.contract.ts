import { authConfigSchema } from '@stack88/schemas';

import { defineEndpoint } from './endpoint.factory.js';

export const authContract = {
  config: defineEndpoint({
    method: 'GET',
    path: '/v1/auth/config',
    response: authConfigSchema,
  }),
} as const;
