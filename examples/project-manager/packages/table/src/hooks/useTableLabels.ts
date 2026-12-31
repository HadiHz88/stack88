import { use } from 'react';

import { TableLabelsContext } from '../model/table-labels.context.js';
import type { TableLabels } from '../model/table.types.js';

export function useTableLabels(): TableLabels {
  const labels = use(TableLabelsContext);

  if (labels === null) {
    throw new Error('Wrap the app in <TableLabelsProvider> before rendering a DataTable.');
  }

  return labels;
}
