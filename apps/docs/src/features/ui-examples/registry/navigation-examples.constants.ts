export const NAVIGATION_EXAMPLES = {
  navBar: {
    page: 'ui/nav-bar',
    isLead: true,
    title: 'Nav bar',
    file: 'NavBarExample.tsx',
    description: 'The raised marker slides to the page you open.',
  },
  tabs: {
    page: 'ui/tabs',
    isLead: true,
    title: 'Tabs',
    file: 'TabsExample.tsx',
    description: 'Click a tab, or move along them with the arrow keys.',
  },
  breadcrumbs: {
    page: 'ui/breadcrumbs',
    isLead: true,
    title: 'Breadcrumbs',
    file: 'BreadcrumbsExample.tsx',
    description: 'On a narrow screen the long name is cut first, and the short ones stay whole.',
  },
  pagination: {
    page: 'ui/pagination',
    isLead: true,
    title: 'Pagination',
    file: 'PaginationExample.tsx',
    description: 'The buttons turn off at both ends.',
  },
} as const;
