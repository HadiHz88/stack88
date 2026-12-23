export const NPM_NOTICE_DIRECTIVE = 'npm-notice';

export const START_ROUTES_DIRECTIVE = 'start-routes';

export const START_ROUTE_DIRECTIVE = 'start-route';

export const START_ROUTES_LEGEND = 'How to start';

export const START_ROUTES = {
  template: {
    title: 'GitHub template',
    pick: 'Pick it to begin with a repository on GitHub, and to look around the template before you trim it.',
  },
  npm: {
    title: 'npm command',
    pick: 'Pick it for the shortest way: one command asks what you want and writes only that.',
  },
} as const;
