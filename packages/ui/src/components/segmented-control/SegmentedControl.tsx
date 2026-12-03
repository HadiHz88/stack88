import { ToggleGroup } from '@base-ui/react/toggle-group';

import { cn } from '../../styles/tv.utils.js';
import { segmentedControlVariants } from './segmented-control.styles.js';
import type { SegmentedControlProps } from './segmented-control.types.js';

export function SegmentedControl<Value extends string = string>({
  value,
  onValueChange,
  className,
  children,
  ...props
}: SegmentedControlProps<Value>) {
  return (
    <ToggleGroup
      {...props}
      className={cn(segmentedControlVariants(), className)}
      onValueChange={(nextValue) => {
        const [next] = nextValue;

        // A toggle group allows un-pressing the active item; a segmented control keeps one selected.
        if (typeof next === 'string') {
          onValueChange(next);
        }
      }}
      value={value === null ? [] : [value]}
    >
      {children}
    </ToggleGroup>
  );
}
