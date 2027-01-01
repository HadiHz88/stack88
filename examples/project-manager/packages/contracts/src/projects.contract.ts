import {
  createProjectSchema,
  projectListQuerySchema,
  projectPageSchema,
  projectParamsSchema,
  projectSchema,
} from '@project-manager/schemas';

import { defineEndpoint } from './endpoint.factory.js';

export const projectsContract = {
  list: defineEndpoint({
    method: 'GET',
    path: '/v1/projects',
    query: projectListQuerySchema,
    response: projectPageSchema,
  }),
  get: defineEndpoint({
    method: 'GET',
    path: '/v1/projects/:id',
    params: projectParamsSchema,
    response: projectSchema,
  }),
  create: defineEndpoint({
    method: 'POST',
    path: '/v1/projects',
    body: createProjectSchema,
    response: projectSchema,
  }),
  remove: defineEndpoint({
    method: 'DELETE',
    path: '/v1/projects/:id',
    params: projectParamsSchema,
    response: projectSchema,
  }),
} as const;
