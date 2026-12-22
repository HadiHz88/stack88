import type { z } from 'zod';

import type {
  createPostSchema,
  myPostListQuerySchema,
  postAuthorSchema,
  postCoverInputSchema,
  postCoverSchema,
  postCoverUploadSchema,
  postListQuerySchema,
  postPageSchema,
  postParamsSchema,
  postSchema,
  postSlugParamsSchema,
  postStatusSchema,
  postSummarySchema,
  updatePostSchema,
} from './post.schema.js';

export type PostStatus = z.infer<typeof postStatusSchema>;

export type PostAuthor = z.infer<typeof postAuthorSchema>;

export type PostCover = z.infer<typeof postCoverSchema>;

export type PostCoverInput = z.infer<typeof postCoverInputSchema>;

export type PostCoverUpload = z.infer<typeof postCoverUploadSchema>;

export type PostSummary = z.infer<typeof postSummarySchema>;

export type Post = z.infer<typeof postSchema>;

export type PostListQuery = z.infer<typeof postListQuerySchema>;

export type MyPostListQuery = z.infer<typeof myPostListQuerySchema>;

export type PostPage = z.infer<typeof postPageSchema>;

export type PostParams = z.infer<typeof postParamsSchema>;

export type PostSlugParams = z.infer<typeof postSlugParamsSchema>;

export type CreatePostInput = z.infer<typeof createPostSchema>;

export type UpdatePostInput = z.infer<typeof updatePostSchema>;
