export const BROWSER_COMPOSE = 'compose.browser.yaml';

export const BROWSER_TASK = 'test:browser';

export const BROWSER_ROOT_SCRIPTS = ['browser:up', 'browser:down', BROWSER_TASK] as const;

export const BROWSER_WEB_PATHS = [
  'apps/web/playwright.config.ts',
  'apps/web/src/app.browser.spec.ts',
] as const;

export const BROWSER_DEV_DEPENDENCY = '@playwright/test';

// The job closes the workflow, like the API's before it: see CI_SNIPPETS in apps.constants.ts.
export const BROWSER_CI_JOB = /\n {2}browser:\n[\s\S]*$/;

export const BROWSER_WEB_SNIPPETS = {
  'apps/web/tsconfig.json': ['"playwright.config.ts", '],
  'apps/web/vitest.config.ts': ["    exclude: ['src/**/*.browser.spec.ts'],\n"],
  'apps/web/README.md': [/## Browser tests\n[\s\S]*?\n(?=## )/, /\| `test:browser` .*\n/],
} as const;
