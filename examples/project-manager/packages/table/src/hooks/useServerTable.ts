import {
  functionalUpdate,
  useTable,
  type ColumnVisibilityState,
  type RowData,
  type RowSelectionState,
} from '@tanstack/react-table';
import { useState } from 'react';

import { serverTableFeatures } from '../model/server-table.options.js';
import type { ServerTableOptions, TableSearch } from '../model/table.types.js';
import {
  paginationPatch,
  readPagination,
  readSorting,
  searchPatch,
  sortingPatch,
} from '../utils/table-search.utils.js';

// The server owns paging, sorting and search: TanStack Table only reads that state from the URL
// and turns every change back into a URL patch. Column visibility and selection stay local.
export function useServerTable<TData extends RowData>({
  data,
  columns,
  rowCount,
  search,
  onSearchChange,
  getRowId,
  defaultSort,
  enableRowSelection = false,
}: ServerTableOptions<TData>) {
  const [columnVisibility, setColumnVisibility] = useState<ColumnVisibilityState>({});
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const pagination = readPagination(search);
  // Selection belongs to the rows on screen, so any new page, sort or search clears it.
  const changeSearch = (patch: TableSearch) => {
    setRowSelection({});
    onSearchChange(patch);
  };
  const sorting = readSorting(search.sort ?? defaultSort);

  return useTable({
    features: serverTableFeatures,
    data,
    columns,
    rowCount,
    getRowId,
    manualPagination: true,
    manualSorting: true,
    manualFiltering: true,
    enableMultiSort: false,
    enableSortingRemoval: false,
    enableRowSelection:
      typeof enableRowSelection === 'function'
        ? (row) => enableRowSelection(row.original)
        : enableRowSelection,
    state: {
      pagination,
      sorting,
      globalFilter: search.q ?? '',
      columnVisibility,
      rowSelection,
    },
    onPaginationChange: (updater) =>
      changeSearch(paginationPatch(functionalUpdate(updater, pagination), pagination)),
    onSortingChange: (updater) =>
      changeSearch(sortingPatch(functionalUpdate(updater, sorting), defaultSort)),
    onGlobalFilterChange: (updater: unknown) =>
      changeSearch(searchPatch(String(functionalUpdate(updater, search.q ?? '')))),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
  });
}
