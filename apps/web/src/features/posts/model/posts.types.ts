import type { z } from 'zod';

import type { EndpointQuery, postsContract } from '@stack88/contracts';

import type { POST_VALIDATION_KEYS } from '$/features/posts/model/posts.constants';
import type {
  postFormSchema,
  postsScopeSchema,
  postsSearchSchema,
} from '$/features/posts/model/posts.schema';

export type PostsSearch = z.infer<typeof postsSearchSchema>;

export type PostsScope = z.infer<typeof postsScopeSchema>;

export type PostFormValues = z.infer<typeof postFormSchema>;

export type PostFormCategory = PostFormValues['categories'][number];

export type PostsListQuery = EndpointQuery<typeof postsContract.list>;

export type MyPostsListQuery = EndpointQuery<typeof postsContract.listMine>;

export type PostViewer = {
  id: string;
  role?: string | null;
};

export type PostValidationKey = (typeof POST_VALIDATION_KEYS)[keyof typeof POST_VALIDATION_KEYS];
