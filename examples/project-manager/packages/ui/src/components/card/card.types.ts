import type { useRender } from '@base-ui/react/use-render';

import type { VariantProps } from '../../styles/tv.utils.js';
import type { cardVariants } from './card.styles.js';

export type CardProps = Omit<useRender.ComponentProps<'div'>, 'className'> &
  VariantProps<typeof cardVariants> & {
    title?: string;
    className?: string;
  };
