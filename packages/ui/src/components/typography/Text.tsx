import { mergeProps } from '@base-ui/react/merge-props';
import { useRender } from '@base-ui/react/use-render';

import { DEFAULT_TYPOGRAPHY_ELEMENT } from './typography.constants.js';
import { typography } from './typography.styles.js';
import type { TextProps } from './typography.types.js';

export function Text({ variant = 'body', tone, weight, className, render, ...props }: TextProps) {
  return useRender({
    defaultTagName: DEFAULT_TYPOGRAPHY_ELEMENT[variant] ?? 'p',
    render,
    props: mergeProps<'p'>({ className: typography({ variant, tone, weight, className }) }, props),
  });
}
