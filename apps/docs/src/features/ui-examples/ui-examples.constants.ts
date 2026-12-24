// The order of the page and of its table of contents. English only, like the rest of the docs.
export const UI_EXAMPLES = {
  buttons: {
    title: 'Buttons',
    file: 'ButtonExample.tsx',
    description:
      'A raised button sinks into its ledge when pressed. Ghost buttons stay flat, for actions that should not compete.',
  },
  fields: {
    title: 'Text fields',
    file: 'FieldExample.tsx',
    description:
      'A field carries its label, description and error, and reads them out as one. Submit the form with a short password to see the error.',
  },
  choices: {
    title: 'Selects and comboboxes',
    file: 'ChoiceExample.tsx',
    description:
      'A select suits a short, fixed list. A combobox filters as you type, keeps several choices as chips, and can search a server.',
  },
  numbers: {
    title: 'Numbers and codes',
    file: 'NumberExample.tsx',
    description:
      'A number field shows and reads numbers the way the locale writes them. A code field takes a whole code pasted into any box.',
  },
  toggles: {
    title: 'Toggles and options',
    file: 'ToggleExample.tsx',
    description:
      'A switch takes effect as soon as it moves, a checkbox waits for its form. A segmented control or radio cards keep exactly one option selected.',
  },
  menus: {
    title: 'Menus',
    file: 'MenuExample.tsx',
    description:
      'Arrow keys, typing a letter and Escape all work. Radio items stay open, so a choice can be changed twice.',
  },
  dialogs: {
    title: 'Dialogs',
    file: 'DialogExample.tsx',
    description:
      'Focus stays inside the dialog and returns to the button that opened it. A confirm dialog names what will happen, and its danger tone turns the button red.',
  },
  feedback: {
    title: 'Feedback',
    file: 'FeedbackExample.tsx',
    description:
      'A callout explains a state in place, a badge labels a record, and a toast confirms something that finished, with a way to undo it.',
  },
  navigation: {
    title: 'Tabs and breadcrumbs',
    file: 'NavigationExample.tsx',
    description:
      'The marker slides to the tab you open. Breadcrumbs stay on one line and shorten long names first.',
  },
  table: {
    title: 'Data table',
    file: 'DataTableExample.tsx',
    description:
      'This one comes from @stack88/table, which wires TanStack Table to the components above: search, sorting, column visibility, selection and pages. Here the state lives in memory; in the web app it lives in the URL.',
  },
} as const;

export const ACCESS_OPTIONS = [
  { value: 'private', label: 'Only you', description: 'Nobody else can open the project.' },
  { value: 'team', label: 'Your team', description: 'Every member can read and edit.' },
] as const;

export const MEMBERS = [
  { name: 'Ada Lovelace', role: 'Admin', joined: '2026-01-04' },
  { name: 'Alan Turing', role: 'Editor', joined: '2026-01-19' },
  { name: 'Annie Easley', role: 'Viewer', joined: '2026-02-02' },
  { name: 'Barbara Liskov', role: 'Editor', joined: '2026-02-11' },
  { name: 'Charles Babbage', role: 'Viewer', joined: '2026-02-27' },
  { name: 'Dennis Ritchie', role: 'Editor', joined: '2026-03-08' },
  { name: 'Edsger Dijkstra', role: 'Editor', joined: '2026-03-30' },
  { name: 'Frances Allen', role: 'Admin', joined: '2026-04-06' },
  { name: 'Grace Hopper', role: 'Admin', joined: '2026-04-21' },
  { name: 'Hedy Lamarr', role: 'Viewer', joined: '2026-05-03' },
  { name: 'Joan Clarke', role: 'Editor', joined: '2026-05-29' },
  { name: 'Katherine Johnson', role: 'Viewer', joined: '2026-06-09' },
  { name: 'Margaret Hamilton', role: 'Admin', joined: '2026-08-01' },
  { name: 'Radia Perlman', role: 'Editor', joined: '2026-09-10' },
] as const;

export const MEMBERS_DEFAULT_SORT = 'name';

export const MEMBERS_PAGE_SIZE = 10;

export const PASSWORD_MIN_LENGTH = 8;

export const CODE_LENGTH = 6;
