import type { ReactNode } from 'react';

import { TableLabelsContext } from '../model/table-labels.context.js';
import type { TableLabels } from '../model/table.types.js';

type Props = {
  labels: TableLabels;
  children: ReactNode;
};

export function TableLabelsProvider({ labels, children }: Props) {
  return <TableLabelsContext value={labels}>{children}</TableLabelsContext>;
}
