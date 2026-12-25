import type { useRender } from '@base-ui/react/use-render';

export type TypographyVariant =
  | 'display'
  | 'headline'
  | 'title'
  | 'section'
  | 'heading'
  | 'subheading'
  | 'brand'
  | 'lede'
  | 'body'
  | 'small'
  | 'label'
  | 'eyebrow'
  | 'caption'
  | 'mono'
  | 'code';

export type TypographyTone =
  'default' | 'muted' | 'accent' | 'success' | 'warning' | 'danger' | 'inherit';

export type TypographyWeight = 'regular' | 'medium' | 'semibold';

export type TypographyOptions = {
  variant?: TypographyVariant;
  tone?: TypographyTone;
  weight?: TypographyWeight;
  className?: string;
};

export type TextProps = Omit<useRender.ComponentProps<'p'>, 'className'> & TypographyOptions;
