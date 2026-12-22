import {
  ADMIN_ROLE,
  POST_DRAFT,
  type CreatePostInput,
  type Post,
  type PostSummary,
} from '@stack88/schemas';

import { postsSortSchema } from '$/features/posts/model/posts.schema';
import type {
  PostFormValues,
  PostsListQuery,
  PostsSearch,
  PostViewer,
} from '$/features/posts/model/posts.types';

export function postsListQuery(search: PostsSearch): PostsListQuery {
  return {
    page: search.page,
    pageSize: search.pageSize,
    q: search.q,
    category: search.category,
    sort: postsSortSchema.parse(search.sort),
  };
}

// Only hides the actions: the API checks every write again.
export function canEditPost(post: Pick<PostSummary, 'author'>, viewer: PostViewer): boolean {
  return post.author.id === viewer.id || viewer.role === ADMIN_ROLE;
}

export function toPostFormValues(post: Post | null): PostFormValues {
  return {
    title: post?.title ?? '',
    body: post?.body ?? '',
    status: post?.status ?? POST_DRAFT,
    categories: post?.categories.map(({ id, name }) => ({ id, name })) ?? [],
  };
}

// The form keeps names for the chips; the API takes ids.
export function toPostInput({ categories, ...values }: PostFormValues): CreatePostInput {
  return { ...values, categoryIds: categories.map((category) => category.id) };
}
