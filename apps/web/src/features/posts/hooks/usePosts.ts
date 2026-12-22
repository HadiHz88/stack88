import { useQuery } from '@tanstack/react-query';

import { POST_DEFAULT_SORT } from '@stack88/schemas';
import { useServerTable } from '@stack88/table';

import { usePostColumns } from '$/features/posts/hooks/usePostColumns';
import type { PostsSearch } from '$/features/posts/model/posts.types';
import { postsQueryOptions } from '$/features/posts/queries/posts.queries';

export function usePosts(search: PostsSearch, onSearchChange: (patch: PostsSearch) => void) {
  const postsQuery = useQuery(postsQueryOptions(search));
  const columns = usePostColumns();
  const table = useServerTable({
    data: postsQuery.data?.items ?? [],
    columns,
    rowCount: postsQuery.data?.total ?? 0,
    search,
    onSearchChange,
    getRowId: (post) => post.id,
    defaultSort: POST_DEFAULT_SORT,
  });

  return {
    table,
    isPending: postsQuery.isPending,
    isError: postsQuery.error !== null,
    isShowingPreviousPage: postsQuery.isPlaceholderData,
    isFiltered: [search.q, search.category, search.status].some((value) => value !== undefined),
  };
}
