import { userSchema } from '@monostack-kit/schemas';

import { defineEndpoint } from './endpoint.factory.js';

export const usersContract = {
  me: defineEndpoint({
    method: 'GET',
    path: '/v1/users/me',
    response: userSchema,
  }),
} as const;
