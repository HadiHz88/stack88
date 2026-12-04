export const TEMPLATE_ONLY_PATHS = [
  'tooling/create',
  '.github/workflows/release.yml',
  'release-please-config.json',
  '.release-please-manifest.json',
  'CHANGELOG.md',
  '.agents/skills/git-workflow',
] as const;

export const TEMPLATE_ONLY_KNIP_WORKSPACES = ['tooling/create'] as const;
