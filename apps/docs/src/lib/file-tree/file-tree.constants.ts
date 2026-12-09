// The fence that holds a tree: ```tree
export const FILE_TREE_LANGUAGE = 'tree';

// Two spaces of indentation go one level down, and two or more end a name and start its note.
export const FILE_TREE_INDENT = 2;
export const FILE_TREE_COLUMN_GAP = /\s{2,}/;
export const FILE_TREE_FOLDER_SUFFIX = '/';

export const FILE_TREE_INLINE_CODE = /`([^`]+)`/g;
export const FILE_TREE_HTML_SPECIAL = /[&<>"]/g;
export const FILE_TREE_HTML_ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
};

// How far one level of nesting moves a name, in `ch`. The stylesheet reads it from the figure, so
// the notes of every level start in one column.
export const FILE_TREE_STEP_CH = 2.5;

// Phosphor's shapes (fill, regular and bold weights), on their 256 grid.
export const FILE_TREE_GLYPH_GRID = 256;
export const FILE_TREE_GLYPHS = {
  folder:
    'M216,72H131.31L104,44.69A15.88,15.88,0,0,0,92.69,40H40A16,16,0,0,0,24,56V200.62A15.41,15.41,0,0,0,39.39,216h177.5A15.13,15.13,0,0,0,232,200.89V88A16,16,0,0,0,216,72ZM40,56H92.69l16,16H40Z',
  folderOpen:
    'M245,110.64A16,16,0,0,0,232,104H216V88a16,16,0,0,0-16-16H130.67L102.94,51.2a16.14,16.14,0,0,0-9.6-3.2H40A16,16,0,0,0,24,64V208h0a8,8,0,0,0,8,8H211.1a8,8,0,0,0,7.59-5.47l28.49-85.47A16.05,16.05,0,0,0,245,110.64ZM93.34,64,123.2,86.4A8,8,0,0,0,128,88h72v16H69.77a16,16,0,0,0-15.18,10.94L40,158.7V64Z',
  file: 'M213.66,82.34l-56-56A8,8,0,0,0,152,24H56A16,16,0,0,0,40,40V216a16,16,0,0,0,16,16H200a16,16,0,0,0,16-16V88A8,8,0,0,0,213.66,82.34ZM160,51.31,188.69,80H160ZM200,216H56V40h88V88a8,8,0,0,0,8,8h48V216Z',
  braces:
    'M54.8,119.49A35.06,35.06,0,0,1,49.05,128a35.06,35.06,0,0,1,5.75,8.51C60,147.24,60,159.83,60,172c0,25.94,1.84,32,20,32a12,12,0,0,1,0,24c-19.14,0-32.2-6.9-38.8-20.51C36,196.76,36,184.17,36,172c0-25.94-1.84-32-20-32a12,12,0,0,1,0-24c18.16,0,20-6.06,20-32,0-12.17,0-24.76,5.2-35.49C47.8,34.9,60.86,28,80,28a12,12,0,0,1,0,24c-18.16,0-20,6.06-20,32C60,96.17,60,108.76,54.8,119.49ZM240,116c-18.16,0-20-6.06-20-32,0-12.17,0-24.76-5.2-35.49C208.2,34.9,195.14,28,176,28a12,12,0,0,0,0,24c18.16,0,20,6.06,20,32,0,12.17,0,24.76,5.2,35.49A35.06,35.06,0,0,0,207,128a35.06,35.06,0,0,0-5.75,8.51C196,147.24,196,159.83,196,172c0,25.94-1.84,32-20,32a12,12,0,0,0,0,24c19.14,0,32.2-6.9,38.8-20.51C220,196.76,220,184.17,220,172c0-25.94,1.84-32,20-32a12,12,0,0,0,0-24Z',
  caret:
    'M184.49,136.49l-80,80a12,12,0,0,1-17-17L159,128,87.51,56.49a12,12,0,1,1,17-17l80,80A12,12,0,0,1,184.49,136.49Z',
} as const;

// The Simple Icons logo for a file, by how its name ends; the first match wins, so the longer
// ending comes first. A colour is the brand's own, and is left out where it would vanish on the
// light or the dark surface: the logo then takes the muted text colour.
export const FILE_TREE_LOGOS = [
  { ends: 'pnpm-workspace.yaml', logo: 'pnpm', color: '#f69220' },
  { ends: 'pnpm-lock.yaml', logo: 'pnpm', color: '#f69220' },
  { ends: 'compose.yaml', logo: 'docker', color: '#2496ed' },
  { ends: 'turbo.json', logo: 'turborepo' },
  { ends: '.spec.ts', logo: 'vitest', color: '#6e9f18' },
  { ends: '.spec.tsx', logo: 'vitest', color: '#6e9f18' },
  { ends: '.tsx', logo: 'react', color: '#149eca' },
  { ends: '.jsx', logo: 'react', color: '#149eca' },
  { ends: '.ts', logo: 'typescript', color: '#3178c6' },
  { ends: '.mjs', logo: 'javascript', color: '#c9a600' },
  { ends: '.js', logo: 'javascript', color: '#c9a600' },
  { ends: '.astro', logo: 'astro', color: '#bc52ee' },
  { ends: '.md', logo: 'markdown' },
  { ends: '.css', logo: 'css', color: '#8a63d2' },
  { ends: '.html', logo: 'html5', color: '#e34f26' },
  { ends: '.yaml', logo: 'yaml', color: '#cb171e' },
  { ends: '.yml', logo: 'yaml', color: '#cb171e' },
  { ends: '.sql', logo: 'postgresql', color: '#4169e1' },
  { ends: '.sh', logo: 'gnubash' },
  { ends: '.env', logo: 'dotenv' },
  { ends: '.env.example', logo: 'dotenv' },
] as const;

// Endings drawn with one of the glyphs above instead: the JSON logo is unreadable at this size.
export const FILE_TREE_GLYPH_FILES = [
  { ends: '.json', glyph: 'braces', color: '#c9a600' },
] as const;
