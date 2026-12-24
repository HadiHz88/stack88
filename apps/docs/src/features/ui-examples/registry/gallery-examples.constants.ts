export const GALLERY_EXAMPLES = {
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
