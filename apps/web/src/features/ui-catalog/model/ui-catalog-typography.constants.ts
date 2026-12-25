export const TYPE_SPECIMENS = [
  { variant: 'display', sample: 'Everything in one stack' },
  { variant: 'headline', sample: 'How the pieces fit together' },
  { variant: 'title', sample: 'Account settings' },
  { variant: 'section', sample: 'Before you start' },
  { variant: 'heading', sample: 'Active sessions' },
  { variant: 'subheading', sample: 'Your profile' },
  { variant: 'brand', sample: 'Stack88' },
  { variant: 'lede', sample: 'One codebase for the web app, the API and the mobile app.' },
  {
    variant: 'body',
    sample: 'Sign-in links expire after one hour. Request a new one if yours has.',
  },
  { variant: 'small', sample: 'Devices signed in to your account.' },
  { variant: 'label', sample: 'Email address' },
  { variant: 'caption', sample: 'Last active 3 minutes ago' },
  { variant: 'eyebrow', sample: 'Signed in' },
  { variant: 'mono', sample: 'apps/web/src/routes' },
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
