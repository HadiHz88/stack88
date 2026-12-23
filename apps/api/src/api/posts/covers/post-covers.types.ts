import type { z } from 'zod';

import type { PostsTable } from '../posts.types.js';
import type { postCoverParamsSchema } from './post-covers.schema.js';

export type PostCoverParams = z.infer<typeof postCoverParamsSchema>;

export type PostCoverColumns = Partial<Pick<PostsTable['$inferSelect'], 'coverKey' | 'coverAlt'>>;

export type PostCoverEdit = {
  editorId: string;
  currentKey: string | null;
};
