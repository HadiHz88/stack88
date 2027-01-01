import type { TableLabels } from '../model/table.types.js';

export const TEST_TABLE_LABELS: TableLabels = {
  search: 'Search people',
  columns: 'Columns',
  selectAll: 'Select all rows',
  selectRow: (name) => `Select ${name}`,
  selected: (count) => `${count} selected`,
  pagination: 'Pages',
  previousPage: 'Previous page',
  nextPage: 'Next page',
  range: (from, to, total) => `${from}–${to} of ${total}`,
  pageSize: (size) => `${size} per page`,
  empty: 'Nobody here',
};
