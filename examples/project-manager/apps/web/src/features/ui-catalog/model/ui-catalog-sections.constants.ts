export const CATALOG_SECTIONS = [
  {
    id: 'colour',
    title: 'Colour',
    description:
      'A violet primary ramp and plain greys form the palette; components only use the role names mapped onto it, which switch with the theme.',
  },
  {
    id: 'type',
    title: 'Type',
    description:
      'Bricolage Grotesque sets headings, Instrument Sans everything else, on a 12 to 72 pixel scale.',
  },
  {
    id: 'buttons',
    title: 'Buttons',
    description:
      'Raised buttons sit on a ledge and sink into it when pressed. Ghost buttons stay flat for low-emphasis actions.',
  },
  {
    id: 'fields',
    title: 'Form fields',
    description:
      'Inputs are recessed wells, the opposite of a button, so it is clear what to type into and what to press. Numbers follow the locale, and a one-time code reads left to right in every language.',
  },
  {
    id: 'feedback',
    title: 'Feedback',
    description:
      'Callouts explain a state inline, badges label a record, toasts confirm an action that finished elsewhere and can offer to undo it.',
  },
  {
    id: 'icons',
    title: 'Icons',
    description:
      'Phosphor, re-exported from @project-manager/ui/icons. Regular for interface chrome, fill for status, bold for small spinners.',
  },
  {
    id: 'navigation',
    title: 'Navigation',
    description:
      'The marker under the current item slides when another one becomes current, and stays put when the page resizes or the language changes. A bar holds links between pages, breadcrumbs show where a page sits, tabs switch panels inside one.',
  },
  {
    id: 'menus',
    title: 'Menus',
    description:
      'Menus float on the overlay shadow and keep keyboard focus inside. Radio groups stay open so a choice can be changed twice. A filter with a short list is a menu; a long one opens on a search box.',
  },
  {
    id: 'dialogs',
    title: 'Dialogs',
    description:
      'A confirm dialog stops an action that is hard to undo and says what will happen; danger actions confirm in red. A plain dialog holds a short form and closes from its own buttons.',
  },
  {
    id: 'tables',
    title: 'Tables',
    description:
      'A table recipe for native elements: muted headers, hairline rows, and edge cells that line up with the card padding.',
  },
  {
    id: 'data-tables',
    title: 'Data tables',
    description:
      'The same recipe driven by @project-manager/table: search, a filter, sortable headers, column visibility, selection and pages. The admin page keeps this state in the URL; here it stays in memory.',
  },
  {
    id: 'avatars',
    title: 'Avatars',
    description:
      'Initials in black on white, or white on black, until a photo loads. The name is always the accessible label.',
  },
  {
    id: 'controls',
    title: 'Controls',
    description:
      'A segmented control keeps exactly one short option selected; radio cards do the same for options that need a sentence each.',
  },
  {
    id: 'toggles',
    title: 'Toggles',
    description:
      'A switch takes effect as soon as it moves; a checkbox waits for its form to be saved. Both read their label, description and error as one.',
  },
  {
    id: 'surfaces',
    title: 'Surfaces',
    description:
      'Cards group related content and carry a soft shadow; separators divide within them.',
  },
] as const;
