import type { ColumnDef, ReactTable, RowData, TableOptions } from '@tanstack/react-table';
import type { z } from 'zod';

import type { serverTableFeatures } from './server-table.options.js';
import type { tableSearchSchema } from './table-search.schema.js';

export type TableSearch = z.infer<typeof tableSearchSchema>;

export type ServerTableFeatures = typeof serverTableFeatures;

export type ServerTable<TData extends RowData> = ReactTable<ServerTableFeatures, TData>;

export type ServerTableColumns<TData extends RowData> = TableOptions<
  ServerTableFeatures,
  TData
>['columns'];

export type ServerTableColumn<TData extends RowData> = ColumnDef<
  ServerTableFeatures,
  TData,
  unknown
>;

export type ServerTableOptions<TData extends RowData> = {
  data: readonly TData[];
  columns: ServerTableColumns<TData>;
  rowCount: number;
  search: TableSearch;
  onSearchChange: (patch: TableSearch) => void;
  getRowId: (row: TData) => string;
  defaultSort?: string;
  enableRowSelection?: boolean | ((row: TData) => boolean);
};

export type TableLabels = {
  search: string;
  columns: string;
  selectAll: string;
  selectRow: (name: string) => string;
  selected: (count: number) => string;
  pagination: string;
  previousPage: string;
  nextPage: string;
  range: (from: number, to: number, total: number) => string;
  pageSize: (size: number) => string;
  empty: string;
};
