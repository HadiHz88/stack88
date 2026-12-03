import { mergeProps } from '@base-ui/react/merge-props';
import { useRender } from '@base-ui/react/use-render';
import { tv, type VariantProps } from 'tailwind-variants';

import { cn } from '../utils/cn.utils.js';

const cardStyles = tv({
  base: 'rounded-lg border border-line bg-surface',
  variants: {
    padding: {
      none: '',
      sm: 'p-4',
      md: 'p-6',
    },
  },
  defaultVariants: {
    padding: 'md',
  },
});

export type CardProps = Omit<useRender.ComponentProps<'div'>, 'className'> &
  VariantProps<typeof cardStyles> & {
    title?: string;
    className?: string;
  };

export function Card({ render, title, padding, className, children, ...props }: CardProps) {
  return useRender({
    defaultTagName: title === undefined ? 'div' : 'section',
    render,
    props: mergeProps<'div'>(
      {
        className: cn(
          cardStyles({ padding }),
          title === undefined ? undefined : 'space-y-3',
          className,
        ),
        children:
          title === undefined ? (
            children
          ) : (
            <>
              <h2 className="text-xs font-semibold tracking-[0.2em] text-muted uppercase">
                {title}
              </h2>
              {children}
            </>
          ),
      },
      props,
    ),
  });
}
