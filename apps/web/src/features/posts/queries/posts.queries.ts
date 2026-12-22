import { keepPreviousData, queryOptions } from '@tanstack/react-query';

import {
  getPost,
  listMyPosts,
  listPostCategories,
  listPosts,
  searchPostCategories,
} from '$/features/posts/api/posts.api';
import { POSTS_QUERY_KEYS, POSTS_SCOPE_MINE } from '$/features/posts/model/posts.constants';
import type { PostsSearch } from '$/features/posts/model/posts.types';
import { postsListQuery } from '$/features/posts/utils/posts.utils';

export function postsQueryOptions(search: PostsSearch) {
  const query = postsListQuery(search);

  return queryOptions({
    queryKey: [...POSTS_QUERY_KEYS.LIST, search],
    queryFn: ({ signal }) =>
      search.scope === POSTS_SCOPE_MINE
        ? listMyPosts({ ...query, status: search.status }, signal)
        : listPosts(query, signal),
    placeholderData: keepPreviousData,
  });
}

export function postQueryOptions(slug: string) {
  return queryOptions({
    queryKey: [...POSTS_QUERY_KEYS.POST, slug],
    queryFn: ({ signal }) => getPost(slug, signal),
  });
}

export const postCategoriesQueryOptions = queryOptions({
  queryKey: POSTS_QUERY_KEYS.CATEGORIES,
  queryFn: ({ signal }) => listPostCategories(signal),
});

export function categorySearchQueryOptions(search: string) {
  return queryOptions({
    queryKey: [...POSTS_QUERY_KEYS.CATEGORY_SEARCH, search],
    queryFn: ({ signal }) => searchPostCategories(search, signal),
    placeholderData: keepPreviousData,
  });
}
