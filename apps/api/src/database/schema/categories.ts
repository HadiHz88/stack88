import { pgTable, text } from 'drizzle-orm/pg-core';

import { CATEGORY_NAME_CONSTRAINT, CATEGORY_SLUG_CONSTRAINT } from '../constraints.constants.js';
import { timestamps, uuidPrimaryKey } from './columns.js';

export const categories = pgTable('categories', {
  id: uuidPrimaryKey(),
  name: text('name').notNull().unique(CATEGORY_NAME_CONSTRAINT),
  slug: text('slug').notNull().unique(CATEGORY_SLUG_CONSTRAINT),
  ...timestamps(),
});
