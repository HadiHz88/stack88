import { Toggle } from '@base-ui/react/toggle';

import { cn } from '../../styles/tv.utils.js';
import { segmentedControlItemVariants } from './segmented-control.styles.js';
import type { SegmentedControlItemProps } from './segmented-control.types.js';

export function SegmentedControlItem<Value extends string = string>({
  size,
  className,
  children,
  ...props
}: SegmentedControlItemProps<Value>) {
  return (
    <Toggle
      {...props}
      className={(state) =>
        cn(segmentedControlItemVariants({ size, pressed: state.pressed }), className)
      }
    >
      {children}
    </Toggle>
  );
}
