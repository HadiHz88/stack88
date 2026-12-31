import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { TableLabelsProvider } from '@project-manager/table';

type Props = {
  children: ReactNode;
};

export function AppTableLabels({ children }: Props) {
  const { t } = useTranslation();

  return (
    <TableLabelsProvider
      labels={{
        search: t('table.search'),
        columns: t('table.columns'),
        selectAll: t('table.selectAll'),
        selectRow: (name) => t('table.selectRow', { name }),
        selected: (count) => t('table.selected', { count }),
        pagination: t('table.pagination'),
        previousPage: t('table.previousPage'),
        nextPage: t('table.nextPage'),
        range: (from, to, total) => t('table.range', { from, to, total }),
        pageSize: (size) => t('table.pageSize', { size }),
        empty: t('table.empty'),
      }}
    >
      {children}
    </TableLabelsProvider>
  );
}
