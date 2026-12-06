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

export const TEMPLATE_ONLY_README_BLOCK =
  /<!-- template-only -->\n[\s\S]*?<!-- \/template-only -->\n\n/;
