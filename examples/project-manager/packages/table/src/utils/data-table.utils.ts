import type { AriaAttributes } from 'react';

import type { TableSortDirection } from '@project-manager/ui';

export function ariaSort(
  canSort: boolean,
  direction: TableSortDirection,
): AriaAttributes['aria-sort'] {
  if (!canSort) {
    return undefined;
  }

  if (direction === false) {
    return 'none';
  }

  return direction === 'asc' ? 'ascending' : 'descending';
}

export function columnLabel(columnId: string, header: unknown, label: string | undefined): string {
  if (label !== undefined) {
    return label;
  }

  return typeof header === 'string' ? header : columnId;
}
