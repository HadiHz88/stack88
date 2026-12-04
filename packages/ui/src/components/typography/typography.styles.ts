import { tv } from '../../styles/tv.utils.js';
import { MUTED_TYPOGRAPHY_VARIANTS } from './typography.constants.js';
import type { TypographyOptions } from './typography.types.js';

const typographyRecipe = tv({
  variants: {
    variant: {
      display:
        'font-display text-4xl font-bold tracking-tighter text-balance sm:text-5xl lg:text-6xl',
      title: 'font-display text-3xl font-bold tracking-tight text-balance',
      heading: 'font-display text-xl font-semibold tracking-tight text-balance',
      subheading: 'font-display text-lg font-semibold tracking-tight',
      body: 'text-base text-pretty',
      label: 'text-sm font-medium',
      caption: 'text-xs',
      eyebrow: 'text-sm font-semibold',
      code: 'rounded-xs bg-surface-subtle px-1 py-0.5 font-mono text-[0.8125em]',
    },
    tone: {
      default: 'text-ink',
      muted: 'text-muted',
      accent: 'text-accent',
      success: 'text-success',
      warning: 'text-warning',
      danger: 'text-danger',
      inherit: '',
    },
    weight: {
      regular: 'font-normal',
      medium: 'font-medium',
      semibold: 'font-semibold',
    },
  },
});

export function typography({
  variant = 'body',
  tone,
  weight,
  className,
}: TypographyOptions = {}): string {
  return typographyRecipe({
    variant,
    tone: tone ?? (MUTED_TYPOGRAPHY_VARIANTS.has(variant) ? 'muted' : 'default'),
    weight,
    className,
  });
}
