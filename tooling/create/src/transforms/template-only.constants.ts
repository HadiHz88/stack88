export const TEMPLATE_ONLY_PATHS = [
  'tooling/create',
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

export const TEMPLATE_ONLY_KNIP_WORKSPACES = ['tooling/create'] as const;

export const ROOT_README = 'README.md';

export const TEMPLATE_ONLY_README_BLOCK =
  /<!-- template-only -->\n[\s\S]*?<!-- \/template-only -->\n\n/;
