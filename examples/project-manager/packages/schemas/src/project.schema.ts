import { z } from 'zod';

import { pageQuerySchema, pageSchema, sortSchema } from './page.schema.js';
import {
  PROJECT_DEFAULT_SORT,
  PROJECT_NAME_MAX_LENGTH,
  PROJECT_NAME_MIN_LENGTH,
  PROJECT_SORT_FIELDS,
} from './project.constants.js';

export const projectSchema = z.object({
  id: z.uuid(),
  name: z.string().trim().min(PROJECT_NAME_MIN_LENGTH).max(PROJECT_NAME_MAX_LENGTH),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export const projectListQuerySchema = pageQuerySchema.extend({
  sort: sortSchema(PROJECT_SORT_FIELDS).default(PROJECT_DEFAULT_SORT),
});

export const projectPageSchema = pageSchema(projectSchema);

export const createProjectSchema = projectSchema.pick({ name: true });

export const projectParamsSchema = z.object({ id: z.uuid() });
