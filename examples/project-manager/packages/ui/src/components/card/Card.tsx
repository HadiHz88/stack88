import { mergeProps } from '@base-ui/react/merge-props';
import { useRender } from '@base-ui/react/use-render';

import { cn } from '../../styles/tv.utils.js';
import { Text } from '../typography/Text.js';
import { cardVariants } from './card.styles.js';
import type { CardProps } from './card.types.js';

export function Card({ render, title, padding, className, children, ...props }: CardProps) {
  return useRender({
    defaultTagName: title === undefined ? 'div' : 'section',
    render,
    props: mergeProps<'div'>(
      {
        className: cn(
          cardVariants({ padding }),
          title === undefined ? undefined : 'space-y-4',
          className,
        ),
        children:
          title === undefined ? (
            children
          ) : (
            <>
              <Text
                render={(headingProps) => <h2 {...headingProps}>{headingProps.children}</h2>}
                variant="subheading"
              >
                {title}
              </Text>
              {children}
            </>
          ),
      },
      props,
    ),
  });
}
