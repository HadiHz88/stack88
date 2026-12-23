import { useQuery } from '@tanstack/react-query';

import { CATEGORY_DEFAULT_SORT } from '@stack88/schemas';
import { useServerTable, type TableSearch } from '@stack88/table';

import { useCategoryColumns } from '$/features/categories/hooks/useCategoryColumns';
import { useCategoryDialogs } from '$/features/categories/hooks/useCategoryDialogs';
import { categoriesQueryOptions } from '$/features/categories/queries/categories.queries';

export function useCategories(search: TableSearch, onSearchChange: (patch: TableSearch) => void) {
  const categoriesQuery = useQuery(categoriesQueryOptions(search));
  const dialogs = useCategoryDialogs();
  const columns = useCategoryColumns({
    onRename: dialogs.openForm,
    onRemove: dialogs.requestRemove,
  });
  const table = useServerTable({
    data: categoriesQuery.data?.items ?? [],
    columns,
    rowCount: categoriesQuery.data?.total ?? 0,
    search,
    onSearchChange,
    getRowId: (category) => category.id,
    defaultSort: CATEGORY_DEFAULT_SORT,
  });

  return {
    ...dialogs,
    table,
    isPending: categoriesQuery.isPending,
    isError: categoriesQuery.error !== null,
    isShowingPreviousPage: categoriesQuery.isPlaceholderData,
  };
}
