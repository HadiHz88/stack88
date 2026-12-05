export const TEMPLATE_ONLY_PATHS = [
  'tooling/create',
  'apps/website',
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

export const TEMPLATE_ONLY_KNIP_WORKSPACES = ['tooling/create', 'apps/website'] as const;

export const WEBSITE_DEPCRUISE_ALIAS = '~/*';

export const WEBSITE_IMPORT_ORDER = '^~/(.*)$';

export const WEBSITE_PRETTIER_OVERRIDE = 'apps/website/**';

export const WEBSITE_LAUNCH_CONFIGURATION = 'website';

export const WEBSITE_CI_SNIPPET = `
      - name: Build website
        if: matrix.task == 'knip'
        run: pnpm exec turbo run build --filter=@stack88/website
`;

export const ROOT_README = 'README.md';

export const TEMPLATE_ONLY_README_BLOCK =
  /<!-- template-only -->\n[\s\S]*?<!-- \/template-only -->\n\n/;
