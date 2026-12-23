export const PRIMARY_RAMP = [
  { step: '50', swatch: 'bg-primary-50' },
  { step: '100', swatch: 'bg-primary-100' },
  { step: '200', swatch: 'bg-primary-200' },
  { step: '300', swatch: 'bg-primary-300' },
  { step: '400', swatch: 'bg-primary-400' },
  { step: '500', swatch: 'bg-primary-500' },
  { step: '600', swatch: 'bg-primary-600' },
  { step: '700', swatch: 'bg-primary-700' },
  { step: '800', swatch: 'bg-primary-800' },
  { step: '900', swatch: 'bg-primary-900' },
  { step: '950', swatch: 'bg-primary-950' },
] as const;

export const COLOR_TOKEN_GROUPS = [
  {
    title: 'Neutrals',
    tokens: [
      { name: 'canvas', swatch: 'bg-canvas' },
      { name: 'surface', swatch: 'bg-surface' },
      { name: 'surface-subtle', swatch: 'bg-surface-subtle' },
      { name: 'line', swatch: 'bg-line' },
      { name: 'line-strong', swatch: 'bg-line-strong' },
      { name: 'muted', swatch: 'bg-muted' },
      { name: 'ink', swatch: 'bg-ink' },
    ],
  },
  {
    title: 'Accent',
    tokens: [
      { name: 'accent-subtle', swatch: 'bg-accent-subtle' },
      { name: 'accent', swatch: 'bg-accent' },
      { name: 'accent-strong', swatch: 'bg-accent-strong' },
      { name: 'accent-ink', swatch: 'bg-accent-ink' },
      { name: 'ring', swatch: 'bg-ring' },
    ],
  },
  {
    title: 'Status',
    tokens: [
      { name: 'success', swatch: 'bg-success' },
      { name: 'warning', swatch: 'bg-warning' },
      { name: 'info', swatch: 'bg-info' },
      { name: 'danger', swatch: 'bg-danger' },
      { name: 'danger-strong', swatch: 'bg-danger-strong' },
    ],
  },
] as const;

export const TYPE_SPECIMENS = [
  { variant: 'display', sample: 'Everything in one stack' },
  { variant: 'title', sample: 'Account settings' },
  { variant: 'heading', sample: 'Active sessions' },
  { variant: 'subheading', sample: 'Your profile' },
  {
    variant: 'body',
    sample: 'Sign-in links expire after one hour. Request a new one if yours has.',
  },
  { variant: 'label', sample: 'Email address' },
  { variant: 'caption', sample: 'Last active 3 minutes ago' },
  { variant: 'eyebrow', sample: 'Signed in' },
  { variant: 'code', sample: 'pnpm services:up' },
] as const;

export const TYPE_SCALE = [
  { step: 'xs', className: 'text-xs', size: '12' },
  { step: 'sm', className: 'text-sm', size: '14' },
  { step: 'base', className: 'text-base', size: '16' },
  { step: 'lg', className: 'text-lg', size: '18' },
  { step: 'xl', className: 'text-xl', size: '21' },
  { step: '2xl', className: 'text-2xl', size: '24' },
  { step: '3xl', className: 'text-3xl', size: '36' },
  { step: '4xl', className: 'text-4xl', size: '48' },
] as const;

export const BUTTON_VARIANTS = ['primary', 'secondary', 'outline', 'ghost', 'danger'] as const;

export const BUTTON_SIZES = ['sm', 'md', 'lg'] as const;

export const BADGE_VARIANTS = ['neutral', 'accent', 'success', 'warning', 'danger'] as const;

export const CALLOUT_SPECIMENS = [
  { variant: 'neutral', body: 'Changes to your email address take effect after you confirm it.' },
  { variant: 'info', body: 'A confirmation link is on its way to ada@example.com.' },
  { variant: 'success', body: 'Password updated. Other devices stay signed in.' },
  { variant: 'warning', body: 'This account has no recovery email. Add one in settings.' },
  { variant: 'danger', body: 'Email or password is incorrect. Check both and try again.' },
] as const;

export const SEGMENT_OPTIONS = ['day', 'week', 'month'] as const;

export const ICON_WEIGHTS = ['thin', 'light', 'regular', 'bold', 'fill', 'duotone'] as const;

export const AVATAR_SIZES = ['sm', 'md', 'lg', 'xl'] as const;

export const AVATAR_NAMES = ['Ada Lovelace', 'Grace Hopper', 'Alan Turing'] as const;

export const TABLE_SAMPLE_ROWS = [
  { name: 'Ada Lovelace', email: 'ada@example.com', role: 'Admin', joined: '2 December 2026' },
  { name: 'Grace Hopper', email: 'grace@example.com', role: 'User', joined: '3 December 2026' },
  { name: 'Alan Turing', email: 'alan@example.com', role: 'User', joined: '4 December 2026' },
] as const;

export const CATALOG_MEMBER_ROLES = ['Admin', 'Editor', 'Viewer'] as const;

export const CATALOG_MEMBERS_DEFAULT_SORT = 'name';

export const CATALOG_MEMBERS = [
  { name: 'Ada Lovelace', role: 'Admin', joined: '2026-01-04' },
  { name: 'Alan Turing', role: 'Editor', joined: '2026-01-19' },
  { name: 'Annie Easley', role: 'Viewer', joined: '2026-02-02' },
  { name: 'Barbara Liskov', role: 'Editor', joined: '2026-02-11' },
  { name: 'Charles Babbage', role: 'Viewer', joined: '2026-02-27' },
  { name: 'Dennis Ritchie', role: 'Editor', joined: '2026-03-08' },
  { name: 'Donald Knuth', role: 'Viewer', joined: '2026-03-15' },
  { name: 'Edsger Dijkstra', role: 'Editor', joined: '2026-03-30' },
  { name: 'Frances Allen', role: 'Admin', joined: '2026-04-06' },
  { name: 'Grace Hopper', role: 'Admin', joined: '2026-04-21' },
  { name: 'Hedy Lamarr', role: 'Viewer', joined: '2026-05-03' },
  { name: 'John McCarthy', role: 'Viewer', joined: '2026-05-17' },
  { name: 'Joan Clarke', role: 'Editor', joined: '2026-05-29' },
  { name: 'Katherine Johnson', role: 'Viewer', joined: '2026-06-09' },
  { name: 'Ken Thompson', role: 'Editor', joined: '2026-06-24' },
  { name: 'Leslie Lamport', role: 'Viewer', joined: '2026-07-05' },
  { name: 'Linus Torvalds', role: 'Viewer', joined: '2026-07-18' },
  { name: 'Margaret Hamilton', role: 'Admin', joined: '2026-08-01' },
  { name: 'Mary Kenneth Keller', role: 'Viewer', joined: '2026-08-14' },
  { name: 'Niklaus Wirth', role: 'Editor', joined: '2026-08-30' },
  { name: 'Radia Perlman', role: 'Editor', joined: '2026-09-10' },
  { name: 'Shafi Goldwasser', role: 'Viewer', joined: '2026-09-26' },
  { name: 'Sophie Wilson', role: 'Editor', joined: '2026-10-07' },
  { name: 'Tim Berners-Lee', role: 'Viewer', joined: '2026-10-22' },
  { name: 'Vint Cerf', role: 'Viewer', joined: '2026-11-04' },
] as const;

export const ROLE_OPTIONS = [
  { value: 'viewer', label: 'Viewer' },
  { value: 'editor', label: 'Editor' },
  { value: 'admin', label: 'Admin' },
  { value: 'owner', label: 'Owner (only one per team)', disabled: true },
] as const;

export const CODE_LENGTH = 6;

export const SAMPLE_SEATS = 12;

export const SAMPLE_PRICE = 1499.5;

export const SHARE_ACCESS_OPTIONS = [
  { value: 'private', label: 'Only you', description: 'Nobody else can open the project.' },
  { value: 'link', label: 'Anyone with the link', description: 'They can read but not edit.' },
  { value: 'team', label: 'Your team', description: 'Every member can read and edit.' },
] as const;

export const NAVIGATION_PAGES = ['Overview', 'Members', 'Billing', 'Audit log'] as const;

export const NAVIGATION_TRAIL = [
  'Home',
  'Projects',
  'A project whose name is long enough to give way before its neighbours do',
] as const;

export const TOPIC_OPTIONS = [
  { value: 'accessibility', label: 'Accessibility' },
  { value: 'backend', label: 'Backend' },
  { value: 'design', label: 'Design' },
  { value: 'frontend', label: 'Frontend' },
  { value: 'security', label: 'Security' },
  { value: 'testing', label: 'Testing' },
] as const;

export const TOAST_LOADING_MS = 1500;
