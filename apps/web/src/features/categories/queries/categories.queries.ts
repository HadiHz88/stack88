import { keepPreviousData, queryOptions } from '@tanstack/react-query';

import type { TableSearch } from '@stack88/table';

import { listCategories } from '$/features/categories/api/categories.api';
import { CATEGORIES_QUERY_KEYS } from '$/features/categories/model/categories.constants';
import { categoriesListQuery } from '$/features/categories/utils/categories.utils';

export function categoriesQueryOptions(search: TableSearch) {
  return queryOptions({
    queryKey: [...CATEGORIES_QUERY_KEYS.LIST, search],
    queryFn: ({ signal }) => listCategories(categoriesListQuery(search), signal),
    placeholderData: keepPreviousData,
  });
}
