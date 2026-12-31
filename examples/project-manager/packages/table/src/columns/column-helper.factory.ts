import { createColumnHelper, type RowData } from '@tanstack/react-table';

import type { ServerTableFeatures } from '../model/table.types.js';

export function createServerColumnHelper<TData extends RowData>() {
  return createColumnHelper<ServerTableFeatures, TData>();
}
