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
  api: `
  integration:
    # The API against the Postgres, Redis and RustFS that \`pnpm services:up\` runs: what PGlite and
    # the in-memory disk of the \`test\` job cannot check, such as presigned uploads and bucket CORS.
    name: test:integration
    if: *not-a-repeat
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: pnpm/action-setup@73e46992e05b19abd31f2f3c20e0e7370d762115 # v6.1.1
      - uses: actions/setup-node@v7
        with:
          node-version-file: .nvmrc
          cache: pnpm

      - name: Install
        run: pnpm install --frozen-lockfile

      - name: Start services
        run: pnpm services:up

      # The suite migrates a database of its own; this runs the production migrator that deploys
      # use, \`dist/database/migrate.js\`, which no test imports.
      - name: Migrate with the production migrator
        run: |
          pnpm exec turbo run build --filter=@stack88/api
          pnpm --filter @stack88/api db:migrate:prod
        env:
          DATABASE_URL: postgresql://postgres:postgres@localhost:5432/stack88_db

      - name: test:integration
        run: pnpm test:integration

      - name: Stop services
        if: always()
        run: pnpm services:down

  image:
    # Deploys run this image and no other job builds it, so a moved file or a version bump that
    # breaks the Dockerfile fails here instead of at deploy time.
    name: docker:api
    if: *not-a-repeat
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7

      - name: Build the API image
        run: docker build --file apps/api/Dockerfile --tag stack88-api .
`,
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

export const INFRA_WORKSPACE_LINE = '  - infra\n';

export const DEPCRUISE_SCRIPT_INFRA = ' infra ';

export const LAUNCH_FILE = '.claude/launch.json';
