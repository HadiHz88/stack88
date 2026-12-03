import { tv } from '../../styles/tv.utils.js';
import { MUTED_TYPOGRAPHY_VARIANTS } from './typography.constants.js';
import type { TypographyOptions } from './typography.types.js';

const typographyRecipe = tv({
  variants: {
    variant: {
      display: 'text-4xl font-semibold tracking-tight sm:text-5xl',
      title: 'text-2xl font-semibold tracking-tight',
      heading: 'text-lg font-semibold tracking-tight',
      subheading: 'text-sm font-semibold',
      body: 'text-sm leading-6',
      label: 'text-sm font-medium',
      caption: 'text-xs',
      eyebrow: 'text-xs font-semibold tracking-[0.2em] uppercase',
      code: 'font-mono text-xs',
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
