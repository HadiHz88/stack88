import {
  categoryListQuerySchema,
  categoryPageSchema,
  categoryParamsSchema,
  categorySchema,
  saveCategorySchema,
} from '@stack88/schemas';

import { defineEndpoint } from './endpoint.factory.js';

export const categoriesContract = {
  list: defineEndpoint({
    method: 'GET',
    path: '/v1/categories',
    query: categoryListQuerySchema,
    response: categoryPageSchema,
  }),
  create: defineEndpoint({
    method: 'POST',
    path: '/v1/categories',
    body: saveCategorySchema,
    response: categorySchema,
  }),
  rename: defineEndpoint({
    method: 'PATCH',
    path: '/v1/categories/:id',
    params: categoryParamsSchema,
    body: saveCategorySchema,
    response: categorySchema,
  }),
  remove: defineEndpoint({
    method: 'DELETE',
    path: '/v1/categories/:id',
    params: categoryParamsSchema,
    response: categorySchema,
  }),
} as const;
