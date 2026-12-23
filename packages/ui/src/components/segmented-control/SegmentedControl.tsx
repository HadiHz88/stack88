import { ToggleGroup } from '@base-ui/react/toggle-group';

import { cn } from '../../styles/tv.utils.js';
import { SlidingIndicator } from '../sliding-indicator/SlidingIndicator.js';
import { segmentedControlVariants } from './segmented-control.styles.js';
import type { SegmentedControlProps } from './segmented-control.types.js';

const styles = segmentedControlVariants();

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
      className={cn(styles.root(), className)}
      onValueChange={(nextValue) => {
        const [next] = nextValue;

        // A toggle group allows un-pressing the active item; a segmented control keeps one selected.
        if (typeof next === 'string') {
          onValueChange(next);
        }
      }}
      value={value === null ? [] : [value]}
    >
      <SlidingIndicator activeSelector='[aria-pressed="true"]' className={styles.indicator()} />
      {children}
    </ToggleGroup>
  );
}
