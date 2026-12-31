import type { projects } from '../../database/schema/projects.js';

export type ProjectRow = typeof projects.$inferSelect;
