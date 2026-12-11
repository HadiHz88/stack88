// Relative to the app root. release-please rewrites it at the repository root on every release.
export const CHANGELOG_PATH = '../../CHANGELOG.md';
export const CHANGELOG_ENTRY_ID = 'changelog';

// release-please's section headings, by the commit type each one collects: the visible
// `changelog-sections` of release-please-config.json, plus the hidden ones older CHANGELOG.md
// entries still use. A test keeps this in step with both files.
export const CHANGELOG_SECTION_TYPES = {
  Features: 'feat',
  'Bug Fixes': 'fix',
  Performance: 'perf',
  'Code Refactoring': 'refactor',
  Reverts: 'revert',
  Documentation: 'docs',
  'Continuous Integration': 'ci',
  'Miscellaneous Chores': 'chore',
  '⚠ BREAKING CHANGES': 'breaking',
} as const satisfies Record<string, string>;

// One lane per part of the repository, ordered as they sit in the graph after the release line.
// A commit scope picks its lane; an unknown scope or none lands on `repo`. Colours are palette
// literals: Tailwind only emits the palette variables a stylesheet uses, and these are inline.
export const CHANGELOG_LANES = [
  { id: 'api', color: 'oklch(64.5% 0.246 16.439)', scopes: ['api'] },
  { id: 'web', color: 'oklch(68.5% 0.169 237.323)', scopes: ['web'] },
  { id: 'mobile', color: 'oklch(69.6% 0.17 162.48)', scopes: ['mobile'] },
  {
    id: 'sites',
    color: 'oklch(66.7% 0.295 322.15)',
    scopes: ['showcase', 'website', 'docs'],
  },
  {
    id: 'packages',
    color: 'oklch(76.9% 0.188 70.08)',
    scopes: [
      'schemas',
      'contracts',
      'i18n',
      'ui',
      'table',
      'utils',
      'tailwind-config',
      'theme',
      'ts-config',
      'oxlint-config',
    ],
  },
  {
    id: 'tooling',
    color: 'oklch(76.8% 0.233 130.85)',
    scopes: ['cli', 'create', 'kit', 'scripts'],
  },
  { id: 'repo', color: 'oklch(70.8% 0 0)', scopes: [] },
] as const;

export const FALLBACK_LANE = 'repo';

// Graph geometry in px: the release line sits GRAPH_INSET from the start edge, each lane one
// GRAPH_LANE_GAP further. Header and fork rows are fixed-height so their curves can be drawn.
export const GRAPH_INSET = 9;
export const GRAPH_LANE_GAP = 14;
export const GRAPH_HEADER_HEIGHT = 56;
export const GRAPH_FORK_HEIGHT = 28;

// Bezier handles for the merge curve, in px below the node, and for the fork curve, as fractions
// of the row height: together they bend each lane like a branch in a git graph.
export const MERGE_HANDLE_NEAR = 8;
export const MERGE_HANDLE_FAR = 14;
export const FORK_HANDLE_LOW = 0.4;
export const FORK_HANDLE_HIGH = 0.6;

export const SHORT_HASH_LENGTH = 7;
