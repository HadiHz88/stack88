import type { JSX } from 'react';

import type { TypographyVariant } from './typography.types.js';

export const MUTED_TYPOGRAPHY_VARIANTS: ReadonlySet<TypographyVariant> = new Set<TypographyVariant>(
  ['caption', 'eyebrow'],
);

export const DEFAULT_TYPOGRAPHY_ELEMENT: Partial<
  Record<TypographyVariant, keyof JSX.IntrinsicElements>
> = {
  display: 'h1',
  title: 'h1',
  heading: 'h2',
  subheading: 'h3',
  code: 'code',
};
