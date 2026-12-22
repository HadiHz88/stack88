import type { CategorySummary } from '@stack88/schemas';

import type { DrizzleDb, UserRecord } from '../../database/database.types.js';
import type { posts } from '../../database/schema/posts.js';

export type PostsTable = typeof posts;

export type PostRow = PostsTable['$inferSelect'] & {
  author: Pick<UserRecord, 'id' | 'name' | 'image'>;
  categories: CategorySummary[];
};

export type PostSummaryRow = Omit<PostRow, 'body'>;

export type PostTransaction = Parameters<Parameters<DrizzleDb['transaction']>[0]>[0];
