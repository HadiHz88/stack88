import type { z } from 'zod';

import type {
  createProjectSchema,
  projectListQuerySchema,
  projectPageSchema,
  projectParamsSchema,
  projectSchema,
} from './project.schema.js';

export type Project = z.infer<typeof projectSchema>;
export type ProjectListQuery = z.infer<typeof projectListQuerySchema>;
export type ProjectPage = z.infer<typeof projectPageSchema>;
export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type ProjectParams = z.infer<typeof projectParamsSchema>;
