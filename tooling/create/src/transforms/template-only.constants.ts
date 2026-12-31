export const TEMPLATE_ONLY_PATHS = [
  'tooling/create',
  'apps/docs',
  'examples',
  '.github/workflows/examples.yml',
  '.github/workflows/release.yml',
  '.github/workflows/dependabot-auto-merge.yml',
  '.github/workflows/new-project.yml',
  'release-please-config.json',
  '.release-please-manifest.json',
  'CHANGELOG.md',
  'ROADMAP.md',
  '.agents/skills/git-workflow',
  'SECURITY.md',
  'CONTRIBUTING.md',
  'CODE_OF_CONDUCT.md',
  '.github/ISSUE_TEMPLATE',
  '.github/pull_request_template.md',
] as const;

export const TEMPLATE_ONLY_KNIP_WORKSPACES = ['tooling/create', 'apps/docs'] as const;

export const DOCS_DEPCRUISE_ALIAS = '~/*';

export const DOCS_IMPORT_ORDER = '^~/(.*)$';

export const DOCS_PRETTIER_OVERRIDE = 'apps/docs/**';

export const DOCS_LAUNCH_CONFIGURATION = 'docs';

export const DOCS_CI_SNIPPET = `
      - name: Build docs
        if: matrix.task == 'knip'
        run: pnpm exec turbo run build --filter=@stack88/docs

      # \`pnpm build\` leaves the variable unset; this keeps the other version of the site building.
      - name: Build docs with the npm command
        if: matrix.task == 'build'
        run: pnpm exec turbo run build --filter=@stack88/docs
        env:
          NPM_CREATE_AVAILABLE: 'true'
`;

export const PRETTIER_IGNORE = '.prettierignore';

export const EXAMPLES_PRETTIER_IGNORE = `
# Each example is a project of its own, formatted by its own configuration.
examples/
`;

export const DOCKERIGNORES = [
  'apps/api/Dockerfile.dockerignore',
  'apps/web/Dockerfile.dockerignore',
] as const;

export const EXAMPLES_DOCKERIGNORE = 'examples/\n';

export const DEPENDABOT_CONFIG = '.github/dependabot.yml';

export const DEPENDABOT_TARGET_BRANCH = /^ {4}target-branch: dev\n/gm;

export const DEPENDABOT_SECURITY_ENTRY_HEAD =
  /\n {2}# Security updates always target[\s\S]*?\n {4}groups:\n(?= {6}security:)/;

export const ROOT_README = 'README.md';

export const AGENTS_GUIDE = 'AGENTS.md';

export const TEMPLATE_ONLY_README_EDITS = [
  [/<!-- template-only -->\n[\s\S]*?<!-- \/template-only -->\n\n/, ''],
  [/## Using this template\n[\s\S]*?\n(?=## )/, ''],
  [
    "  docs/       this template's own site, built like the showcase; not in created projects — port 4322\n",
    '',
  ],
  [
    '  create/           `@stack88/create` (npm): scaffolds a new project from a tagged release\n',
    '',
  ],
  [' and `apps/docs`', ''],
  [/- \[`tooling\/create\/README\.md`\][\s\S]*?\n(?=\n)/, ''],
  [
    ' Releases are cut by release-please from those commits; see\n[`tooling/create/README.md`](tooling/create/README.md#releasing).',
    '',
  ],
] as const;

export const TEMPLATE_ONLY_GUIDE_EDITS = [
  ['setup, template usage, and tooling', 'setup and tooling'],
  ['`add-package`, `db-migration` and `git-workflow` are', '`add-package` and `db-migration` are'],
  [
    "apps/docs       this template's own site, built like the showcase; removed from the projects it creates\n",
    '',
  ],
  [
    'tooling/create  `@stack88/create`, the npm scaffolder; removed from the projects it creates\n',
    '',
  ],
  [
    'examples        small apps made with the scaffolder, each a project of its own; removed from new projects\n',
    '',
  ],
  [' `apps/docs/src` follows the same layout.', ''],
  [/\*\*`tooling\/create\/src`\*\*[\s\S]*?\n\n/, ''],
  ['`apps/showcase`, and `apps/docs`:', 'and `apps/showcase`:'],
  ['`~/*` in `apps/docs` and `@/*`', 'and `@/*`'],
  ['`$/*`,\n`@/*` and `~/*`, then', '`$/*`\nand `@/*`, then'],
] as const;

export const TEMPLATE_ONLY_SKILL_EDITS = {
  '.agents/skills/add-i18n-keys/SKILL.md': [
    ['(for apps/showcase and apps/docs)', '(for apps/showcase)'],
    [
      '## B. Astro sites (`apps/showcase` and `apps/docs`, Paraglide JS)',
      '## B. Astro site (`apps/showcase`, Paraglide JS)',
    ],
    [
      'Both sites are built the same way and are independent of `@stack88/i18n`. Each has its own\ncatalogs,',
      'The showcase is independent of `@stack88/i18n`. It has its own\ncatalogs,',
    ],
    ['`SHOWCASE_LOCALES` / `SITE_LOCALES`', '`SHOWCASE_LOCALES`'],
    ['\n   (`~/i18n/messages.utils` in `apps/docs`), keyed', ',\n   keyed'],
    [/In `apps\/docs` the docs pages' markdown[\s\S]*?\n\n/, ''],
    [/apps\/<site>/g, 'apps/showcase'],
    [/ && pnpm --filter @stack88\/docs test +# Astro sites/, ' # Astro site'],
  ],
  '.agents/skills/add-package/SKILL.md': [
    [/ `tooling\/create` lists no packages:[\s\S]*?everywhere\./, ''],
    [
      '"Where things live";\n   - `apps/docs/src/content/docs/index.md`: the packages table.',
      '"Where things live".',
    ],
  ],
} as const;
