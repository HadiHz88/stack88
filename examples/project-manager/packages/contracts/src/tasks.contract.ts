import {
  createTaskSchema,
  projectTasksParamsSchema,
  taskListSchema,
  taskParamsSchema,
  taskSchema,
  updateTaskSchema,
} from '@project-manager/schemas';

import { defineEndpoint } from './endpoint.factory.js';

export const tasksContract = {
  list: defineEndpoint({
    method: 'GET',
    path: '/v1/projects/:projectId/tasks',
    params: projectTasksParamsSchema,
    response: taskListSchema,
  }),
  create: defineEndpoint({
    method: 'POST',
    path: '/v1/projects/:projectId/tasks',
    params: projectTasksParamsSchema,
    body: createTaskSchema,
    response: taskSchema,
  }),
  update: defineEndpoint({
    method: 'PATCH',
    path: '/v1/tasks/:id',
    params: taskParamsSchema,
    body: updateTaskSchema,
    response: taskSchema,
  }),
  remove: defineEndpoint({
    method: 'DELETE',
    path: '/v1/tasks/:id',
    params: taskParamsSchema,
    response: taskSchema,
  }),
} as const;
