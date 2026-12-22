import type { categories } from '../../database/schema/categories.js';

export type CategoryRow = typeof categories.$inferSelect;
