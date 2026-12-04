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
      'Inputs are recessed wells, the opposite of a button, so it is clear what to type into and what to press.',
  },
  {
    id: 'feedback',
    title: 'Feedback',
    description:
      'Callouts explain a state inline, badges label a record, toasts confirm an action that finished elsewhere.',
  },
  {
    id: 'icons',
    title: 'Icons',
    description:
      'Phosphor, re-exported from @monostack-kit/ui/icons. Regular for interface chrome, fill for status, bold for small spinners.',
  },
  {
    id: 'menus',
    title: 'Menus',
    description:
      'Menus float on the overlay shadow and keep keyboard focus inside. Radio groups stay open so a choice can be changed twice.',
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
    description: 'A segmented control keeps exactly one option selected.',
  },
  {
    id: 'surfaces',
    title: 'Surfaces',
    description:
      'Cards group related content and carry a soft shadow; separators divide within them.',
  },
] as const;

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

export const AVATAR_SIZES = ['sm', 'md', 'lg'] as const;

export const AVATAR_NAMES = ['Ada Lovelace', 'Grace Hopper', 'Alan Turing'] as const;
