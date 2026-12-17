export const TEMPLATE_ONLY_PATHS = [
  'tooling/create',
  'apps/docs',
  '.github/workflows/release.yml',
  '.github/workflows/dependabot-auto-merge.yml',
  'release-please-config.json',
  '.release-please-manifest.json',
  'CHANGELOG.md',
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
`;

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
    '  create/           `create-stack88` (npm): scaffolds a new project from a tagged release\n',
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
    'tooling/create  `create-stack88`, the npm scaffolder; removed from the projects it creates\n',
    '',
  ],
  [' `apps/docs/src` follows the same layout.', ''],
  [/\*\*`tooling\/create\/src`\*\*[\s\S]*?\n\n/, ''],
  ['`apps/showcase`, and `apps/docs`:', 'and `apps/showcase`:'],
  ['`~/*` in `apps/docs` and `@/*`', 'and `@/*`'],
  ['`$/*`,\n`@/*` and `~/*`, then', '`$/*`\nand `@/*`, then'],
  [
    '`apps/mobile`, `packages/{ui,contracts,schemas,table,i18n}`\n  and `tooling/create` run',
    '`apps/mobile` and `packages/{ui,contracts,schemas,table,i18n}`\n  run',
  ],
] as const;
