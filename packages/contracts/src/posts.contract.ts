import {
  createPostSchema,
  myPostListQuerySchema,
  postCoverUploadRequestSchema,
  postCoverUploadSchema,
  postListQuerySchema,
  postPageSchema,
  postParamsSchema,
  postSchema,
  postSlugParamsSchema,
  updatePostSchema,
} from '@stack88/schemas';

import { defineEndpoint } from './endpoint.factory.js';

export const postsContract = {
  list: defineEndpoint({
    method: 'GET',
    path: '/v1/posts',
    query: postListQuerySchema,
    response: postPageSchema,
  }),
  listMine: defineEndpoint({
    method: 'GET',
    path: '/v1/posts/mine',
    query: myPostListQuerySchema,
    response: postPageSchema,
  }),
  getBySlug: defineEndpoint({
    method: 'GET',
    path: '/v1/posts/by-slug/:slug',
    params: postSlugParamsSchema,
    response: postSchema,
  }),
  createCoverUpload: defineEndpoint({
    method: 'POST',
    path: '/v1/posts/covers/upload',
    status: 200,
    body: postCoverUploadRequestSchema,
    response: postCoverUploadSchema,
  }),
  create: defineEndpoint({
    method: 'POST',
    path: '/v1/posts',
    body: createPostSchema,
    response: postSchema,
  }),
  update: defineEndpoint({
    method: 'PATCH',
    path: '/v1/posts/:id',
    params: postParamsSchema,
    body: updatePostSchema,
    response: postSchema,
  }),
  remove: defineEndpoint({
    method: 'DELETE',
    path: '/v1/posts/:id',
    params: postParamsSchema,
    response: postSchema,
  }),
} as const;
