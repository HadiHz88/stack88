import {
  ADMIN_ROLE,
  POST_DRAFT,
  type CreatePostInput,
  type Post,
  type PostSummary,
} from '@stack88/schemas';
import type { ComboboxOption } from '@stack88/ui';

import { POST_SCHEDULED } from '$/features/posts/model/posts.constants';
import { postsSortSchema } from '$/features/posts/model/posts.schema';
import type {
  PostFormValues,
  PostsListQuery,
  PostsSearch,
  PostViewer,
} from '$/features/posts/model/posts.types';
import { fromDateTimeInput, toDateTimeInput } from '$/features/posts/utils/publish-date.utils';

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

export function isPostScheduled<TPost extends Pick<PostSummary, 'status' | 'publishAt'>>(
  post: TPost,
): post is TPost & { publishAt: string } {
  return post.status === POST_DRAFT && post.publishAt !== null;
}

export function toPostFormValues(post: Post | null): PostFormValues {
  if (post === null) {
    return {
      title: '',
      body: '',
      status: POST_DRAFT,
      publishAt: '',
      cover: null,
      coverAlt: '',
      categories: [],
    };
  }

  return {
    title: post.title,
    body: post.body,
    status: isPostScheduled(post) ? POST_SCHEDULED : post.status,
    publishAt: post.publishAt === null ? '' : toDateTimeInput(new Date(post.publishAt)),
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

// The form keeps what it shows: names for the chips, a URL for the cover, scheduling as a status. The
// API takes ids, the cover's key, and a draft with a date.
export function toPostInput({
  categories,
  cover,
  coverAlt,
  status,
  publishAt,
  ...values
}: PostFormValues): CreatePostInput {
  return {
    ...values,
    status: status === POST_SCHEDULED ? POST_DRAFT : status,
    publishAt: status === POST_SCHEDULED ? fromDateTimeInput(publishAt) : null,
    cover: cover === null ? null : { key: cover.key, alt: coverAlt },
    categoryIds: categories.map((category) => category.id),
  };
}
