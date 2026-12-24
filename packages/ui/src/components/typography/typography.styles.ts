import { tv } from '../../styles/tv.utils.js';
import { MUTED_TYPOGRAPHY_VARIANTS } from './typography.constants.js';
import type { TypographyOptions } from './typography.types.js';

const typographyRecipe = tv({
  variants: {
    variant: {
      display: 'type-display',
      headline: 'type-headline',
      title: 'type-title',
      section: 'type-section',
      heading: 'type-heading',
      subheading: 'type-subheading',
      brand: 'type-brand',
      lede: 'type-lede',
      body: 'type-body',
      small: 'type-small',
      label: 'type-label',
      eyebrow: 'type-eyebrow',
      caption: 'type-caption',
      mono: 'type-mono',
      code: 'type-code',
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
