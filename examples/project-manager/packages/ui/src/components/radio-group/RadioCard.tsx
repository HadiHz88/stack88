import { Radio } from '@base-ui/react/radio';
import { useId } from 'react';

import { radioCardVariants } from './radio-group.styles.js';
import type { RadioCardProps } from './radio-group.types.js';

const styles = radioCardVariants();

export function RadioCard({ value, label, description, disabled }: RadioCardProps) {
  const labelId = useId();
  const descriptionId = useId();

  return (
    <label className={styles.root()}>
      <Radio.Root
        aria-describedby={description === undefined ? undefined : descriptionId}
        aria-labelledby={labelId}
        className={styles.radio()}
        disabled={disabled}
        value={value}
      >
        <Radio.Indicator className={styles.indicator()} />
      </Radio.Root>
      <span>
        <span className={styles.label()} id={labelId}>
          {label}
        </span>
        {description === undefined ? null : (
          <span className={styles.description()} id={descriptionId}>
            {description}
          </span>
        )}
      </span>
    </label>
  );
}
