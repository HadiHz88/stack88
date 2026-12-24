import { REPOSITORY_URL } from '~/lib/site.constants';

import { ACTION_EXAMPLES } from './registry/action-examples.constants';
import { CHOICE_EXAMPLES } from './registry/choice-examples.constants';
import { DISPLAY_EXAMPLES } from './registry/display-examples.constants';
import { GALLERY_EXAMPLES } from './registry/gallery-examples.constants';
import { NAVIGATION_EXAMPLES } from './registry/navigation-examples.constants';
import { OVERLAY_EXAMPLES } from './registry/overlay-examples.constants';
import { TABLE_EXAMPLES } from './registry/table-examples.constants';
import { TEXT_FIELD_EXAMPLES } from './registry/text-field-examples.constants';

// One file for each group of pages, in page order. English only, like the rest of the docs. `page` is
// the id of the page that runs the example, and the one marked `isLead` opens it, above the text and
// without a heading.
export const UI_EXAMPLES = {
  ...TEXT_FIELD_EXAMPLES,
  ...CHOICE_EXAMPLES,
  ...ACTION_EXAMPLES,
  ...OVERLAY_EXAMPLES,
  ...DISPLAY_EXAMPLES,
  ...NAVIGATION_EXAMPLES,
  ...TABLE_EXAMPLES,
  ...GALLERY_EXAMPLES,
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
