import { REPOSITORY_URL } from '~/lib/site.constants';

// In page order. English only, like the rest of the docs. `page` is the id of the page that runs the
// example, and the one marked `isLead` opens it, above the text and without a heading.
export const UI_EXAMPLES = {
  selectField: {
    page: 'ui/select-field',
    isLead: true,
    title: 'Select field',
    file: 'SelectFieldExample.tsx',
    description:
      'Open it with a click, Enter or the arrow keys, and type a letter to jump to an option.',
  },
  selectFieldForm: {
    page: 'ui/select-field',
    title: 'In a form',
    file: 'SelectFieldFormExample.tsx',
    description:
      'Give it a name and the form submits the chosen value. Press the button before choosing to see the error.',
  },
  selectFieldStates: {
    page: 'ui/select-field',
    title: 'Options and fields that are off',
    file: 'SelectFieldStatesExample.tsx',
    description:
      'A disabled option stays in the list, so people know it exists. A disabled field does not open. A read-only one opens but keeps its value.',
  },
  buttons: {
    page: 'ui/index',
    title: 'Buttons',
    file: 'ButtonExample.tsx',
    description:
      'A raised button sinks into its ledge when pressed. Ghost buttons stay flat, for actions that should not compete.',
  },
  fields: {
    page: 'ui/index',
    title: 'Text fields',
    file: 'FieldExample.tsx',
    description:
      'A field carries its label, description and error, and reads them out as one. Submit the form with a short password to see the error.',
  },
  choices: {
    page: 'ui/index',
    title: 'Selects and comboboxes',
    file: 'ChoiceExample.tsx',
    description:
      'A select suits a short, fixed list. A combobox filters as you type, keeps several choices as chips, and can search a server.',
  },
  numbers: {
    page: 'ui/index',
    title: 'Numbers and codes',
    file: 'NumberExample.tsx',
    description:
      'A number field shows and reads numbers the way the locale writes them. A code field takes a whole code pasted into any box.',
  },
  toggles: {
    page: 'ui/index',
    title: 'Toggles and options',
    file: 'ToggleExample.tsx',
    description:
      'A switch takes effect as soon as it moves, a checkbox waits for its form. A segmented control or radio cards keep exactly one option selected.',
  },
  menus: {
    page: 'ui/index',
    title: 'Menus',
    file: 'MenuExample.tsx',
    description:
      'Arrow keys, typing a letter and Escape all work. Radio items stay open, so a choice can be changed twice.',
  },
  dialogs: {
    page: 'ui/index',
    title: 'Dialogs',
    file: 'DialogExample.tsx',
    description:
      'Focus stays inside the dialog and returns to the button that opened it. A confirm dialog names what will happen, and its danger tone turns the button red.',
  },
  feedback: {
    page: 'ui/index',
    title: 'Feedback',
    file: 'FeedbackExample.tsx',
    description:
      'A callout explains a state in place, a badge labels a record, and a toast confirms something that finished, with a way to undo it.',
  },
  navigation: {
    page: 'ui/index',
    title: 'Tabs and breadcrumbs',
    file: 'NavigationExample.tsx',
    description:
      'The marker slides to the tab you open. Breadcrumbs stay on one line and shorten long names first.',
  },
  table: {
    page: 'ui/index',
    title: 'Data table',
    file: 'DataTableExample.tsx',
    description:
      'This one comes from @stack88/table, which wires TanStack Table to the components above: search, sorting, column visibility, selection and pages. Here the state lives in memory; in the web app it lives in the URL.',
  },
} as const;

export const BASE_UI_COMPONENTS_URL = 'https://base-ui.com/react/components/';

export const UI_SOURCE_URL = `${REPOSITORY_URL}/blob/master/packages/ui/src/components/`;

// What each kind of file in a component's folder is for, in the order the page lists them.
export const UI_FILE_ROLES = [
  { ending: '.styles.ts', role: 'the look: spacing, colours and states' },
  { ending: '.tsx', role: 'the parts and how they behave' },
  { ending: '.types.ts', role: 'the props' },
  { ending: '.utils.ts', role: 'helpers' },
  { ending: '.constants.ts', role: 'fixed values' },
] as const;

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
