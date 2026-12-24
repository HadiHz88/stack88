// Sidebar groups, in order. The docs are English only, so these are their labels too.
export const DOCS_SECTIONS = [
  'Start here',
  'Scaffolder',
  'Building with AI',
  'Tutorial',
  'Fundamentals',
  'Conventions',
  'Authentication',
  'Security',
  'Features',
  'UI',
  'Apps',
  'CLI',
  'Deployment',
] as const;

export const DOCS_INDEX_ID = 'index';

// h2 and h3: the table of contents skips deeper headings.
export const TOC_DEPTHS = [2, 3] as const;

// The table of contents marks the last heading above this fraction of the viewport's height.
export const TOC_READING_LINE = 0.25;
