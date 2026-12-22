import {
  ADMIN_ROLE,
  POST_DRAFT,
  type CreatePostInput,
  type Post,
  type PostSummary,
} from '@stack88/schemas';
import type { ComboboxOption } from '@stack88/ui';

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

export function isPostAuthor(post: Pick<PostSummary, 'author'>, viewer: PostViewer): boolean {
  return post.author.id === viewer.id;
}

// Only hides the actions: the API checks every write again.
export function canEditPost(post: Pick<PostSummary, 'author'>, viewer: PostViewer): boolean {
  return isPostAuthor(post, viewer) || viewer.role === ADMIN_ROLE;
}

export function toPostFormValues(post: Post | null): PostFormValues {
  if (post === null) {
    return { title: '', body: '', status: POST_DRAFT, cover: null, coverAlt: '', categories: [] };
  }

  return {
    title: post.title,
    body: post.body,
    status: post.status,
    cover: post.cover,
    coverAlt: post.cover?.alt ?? '',
    categories: post.categories.map(({ id, name }) => ({ id, name })),
  };
}

export function toCategoryFilterOption({
  slug,
  name,
}: PostSummary['categories'][number]): ComboboxOption {
  return { value: slug, label: name };
}

// The form keeps what it shows, names for the chips and a URL for the cover; the API takes ids and
// the cover's key.
export function toPostInput({
  categories,
  cover,
  coverAlt,
  ...values
}: PostFormValues): CreatePostInput {
  return {
    ...values,
    cover: cover === null ? null : { key: cover.key, alt: coverAlt },
    categoryIds: categories.map((category) => category.id),
  };
}
