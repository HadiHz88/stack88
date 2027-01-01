import type { tasks } from '../../database/schema/tasks.js';

export type TaskRow = typeof tasks.$inferSelect;
