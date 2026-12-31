import { index, pgTable, text, uuid } from 'drizzle-orm/pg-core';

import { TASK_DEFAULT_STATUS, TASK_STATUSES } from '@project-manager/schemas';

import { timestamps, uuidPrimaryKey } from './columns.js';
import { projects } from './projects.js';

export const tasks = pgTable(
  'tasks',
  {
    id: uuidPrimaryKey(),
    projectId: uuid('project_id')
      .notNull()
      .references(() => projects.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    status: text('status', { enum: TASK_STATUSES }).notNull().default(TASK_DEFAULT_STATUS),
    ...timestamps(),
  },
  (table) => [index('tasks_project_id_idx').on(table.projectId)],
);
