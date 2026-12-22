import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';

import type { ComboboxOption } from '@stack88/ui';

import { useCategorySearch } from '$/features/posts/hooks/useCategorySearch';
import type { PostsSearch } from '$/features/posts/model/posts.types';
import { postsQueryOptions } from '$/features/posts/queries/posts.queries';
import { toCategoryFilterOption } from '$/features/posts/utils/posts.utils';

export function useCategoryFilter(
  search: PostsSearch,
  onSearchChange: (patch: PostsSearch) => void,
) {
  const [picked, setPicked] = useState<ComboboxOption | null>(null);
  // The table fetches the posts; this only reads what it got.
  const { data: posts } = useQuery({ ...postsQueryOptions(search), enabled: false });
  const { categories, ...categorySearch } = useCategorySearch();
  const options = categories.map(toCategoryFilterOption);

  function selected(slug: string): ComboboxOption {
    // The URL holds only the slug. After a reload its name comes from the posts it filters.
    const known = [
      ...(picked === null ? [] : [picked]),
      ...options,
      ...(posts?.items ?? []).flatMap((post) => post.categories.map(toCategoryFilterOption)),
    ];

    return known.find((option) => option.value === slug) ?? { value: slug, label: slug };
  }

  return {
    ...categorySearch,
    options,
    value: search.category === undefined ? null : selected(search.category),
    onValueChange: (next: ComboboxOption | null) => {
      setPicked(next);
      onSearchChange({ category: next?.value, page: undefined });
    },
  };
}
