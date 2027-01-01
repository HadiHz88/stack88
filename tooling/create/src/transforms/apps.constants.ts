export const DEPCRUISE_ALIASES = [
  { app: 'web', alias: '$/*', target: 'apps/web/src/*' },
  { app: 'showcase', alias: '$/*', target: 'apps/showcase/src/*' },
  { app: 'mobile', alias: '@/*', target: 'apps/mobile/src/*' },
] as const;

export const PRETTIER_OVERRIDES = {
  web: 'apps/web/**',
  showcase: 'apps/showcase/**',
} as const;

export const TURBO_BUILD_ENV = {
  web: ['VITE_API_URL', 'VITE_STORAGE_URL', 'VITE_WEB_URL', 'TAURI_ENV_PLATFORM'],
  mobile: 'EXPO_PUBLIC_API_URL',
} as const;

export const TAILWIND_APPS = ['web', 'showcase'] as const;

export const TAILWIND_CONFIG_WORKSPACE = 'packages/tailwind-config';

export const TAILWIND_CONFIG_FONTS = '@fontsource-variable/*';

export const LAUNCH_CONFIGURATIONS = {
  api: 'api',
  web: 'web',
  showcase: 'showcase',
} as const;

export const API_ROOT_SCRIPTS = [
  'test:integration',
  'services:up',
  'services:down',
  'services:reset',
  'services:logs',
] as const;

export const API_TURBO_TASK = 'test:integration';

export const API_ONLY_PATHS = ['compose.yaml', 'docker'] as const;

export const CI_WORKFLOW = '.github/workflows/ci.yml';

export const CI_SNIPPETS = {
  // The API's jobs close the workflow, so the cut runs to the end of the file and does not depend on
  // their steps, which Dependabot rewrites when it bumps an action.
  api: /\n {2}integration:\n[\s\S]*$/,
  web: `        env:
          # Placeholders for the web build: the bundle is only compiled here, never served.
          VITE_API_URL: http://localhost:3000
          VITE_STORAGE_URL: http://localhost:9000
`,
  showcase: `
      # knip resolves \`$paraglide/*\` in apps/showcase only once its build has generated them.
      - name: Build showcase
        if: matrix.task == 'knip'
        run: pnpm exec turbo run build --filter=@stack88/showcase
`,
} as const;

// Only the Expo SDK holds React back; without it Dependabot can update React like any package.
export const DEPENDABOT_MOBILE_SNIPPET =
  / {4}# The Expo SDK pins[\s\S]*?\n {4}ignore:\n[\s\S]*?\n(?= {6}# cache-manager)/;

export const INFRA_WORKSPACE_LINE = '  - infra\n';

export const DEPCRUISE_SCRIPT_INFRA = ' infra ';

export const LAUNCH_FILE = '.claude/launch.json';
