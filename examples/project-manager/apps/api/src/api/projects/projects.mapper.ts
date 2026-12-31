import { projectSchema, type Project } from '@project-manager/schemas';

import type { ProjectRow } from './projects.types.js';

export function toProject(row: ProjectRow): Project {
  return projectSchema.parse({
    id: row.id,
    name: row.name,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  });
}
