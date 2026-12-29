// Sidebar groups, in order. Both areas are English only, so these are their labels too.
export const DOCS_SECTIONS = [
  'Start here',
  'Scaffolder',
  'Building with AI',
  'Tutorial',
  'Fundamentals',
  'Conventions',
  'Database',
  'Authentication',
  'Security',
  'Features',
  'Adding to your app',
  'Apps',
  'CLI',
  'Deployment',
] as const;

export const UI_SECTIONS = [
  'Overview',
  'Actions',
  'Forms',
  'Overlays and messages',
  'Display',
  'Navigation',
  'Tables',
] as const;

export const ALL_SECTIONS = [...DOCS_SECTIONS, ...UI_SECTIONS] as const;

// Starts the id of every page of the UI area, which has its own collection and its own sidebar.
export const UI_ID_PREFIX = 'ui/';

export const DOCS_INDEX_ID = 'index';

// h2 and h3: the table of contents skips deeper headings.
export const TOC_DEPTHS = [2, 3] as const;

// The table of contents marks the last heading above this fraction of the viewport's height.
export const TOC_READING_LINE = 0.25;

// Which sidebar sections are open, and how far the sidebar is scrolled, for this browser tab.
export const SIDEBAR_STORAGE_KEY = 'docs-sidebar';
