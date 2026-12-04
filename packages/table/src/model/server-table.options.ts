import {
  columnFilteringFeature,
  columnVisibilityFeature,
  globalFilteringFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  tableFeatures,
} from '@tanstack/react-table';

import type { ServerColumnMeta } from './column-meta.types.js';

export const serverTableFeatures = tableFeatures({
  columnFilteringFeature,
  columnVisibilityFeature,
  globalFilteringFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  // Type-only slot: TanStack strips it at runtime and types `columnDef.meta` from it, so the
  // assertion is what carries the type.
  // oxlint-disable-next-line typescript/no-unnecessary-type-assertion
  columnMeta: {} as ServerColumnMeta,
});
