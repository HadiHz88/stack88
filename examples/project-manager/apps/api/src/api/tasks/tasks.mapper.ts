import { taskSchema, type Task } from '@project-manager/schemas';

import type { TaskRow } from './tasks.types.js';

export function toTask(row: TaskRow): Task {
  return taskSchema.parse({
    id: row.id,
    title: row.title,
    status: row.status,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  });
}
