export const TABLE_EXAMPLES = {
  tableStyles: {
    page: 'ui/table',
    isLead: true,
    title: 'Table',
    file: 'TableExample.tsx',
    description: 'Press the first header to turn the order around.',
  },
  filters: {
    page: 'ui/filters',
    isLead: true,
    title: 'Filters',
    file: 'FiltersExample.tsx',
    description: 'A menu for a short list, and one with a search box for a long one.',
  },
  dataTable: {
    page: 'ui/data-table',
    isLead: true,
    title: 'Data table',
    file: 'DataTableExample.tsx',
    description:
      'Search, sort, hide a column, select rows and change page. Here the state is in memory. In the web app it is in the address.',
  },
} as const;
