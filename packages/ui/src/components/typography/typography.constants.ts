import type { JSX } from 'react';

import type { TypographyVariant } from './typography.types.js';

export const MUTED_TYPOGRAPHY_VARIANTS: ReadonlySet<TypographyVariant> = new Set<TypographyVariant>(
  ['lede', 'eyebrow', 'caption'],
);

export const DEFAULT_TYPOGRAPHY_ELEMENT: Partial<
  Record<TypographyVariant, keyof JSX.IntrinsicElements>
> = {
  display: 'h1',
  headline: 'h1',
  title: 'h1',
  section: 'h2',
  heading: 'h2',
  subheading: 'h3',
  brand: 'span',
  mono: 'code',
  code: 'code',
};
