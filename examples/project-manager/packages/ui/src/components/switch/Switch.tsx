import { Switch as BaseSwitch } from '@base-ui/react/switch';

import { switchVariants } from './switch.styles.js';
import type { SwitchProps } from './switch.types.js';

const styles = switchVariants();

export function Switch({ className, ...props }: SwitchProps) {
  return (
    <BaseSwitch.Root {...props} className={styles.root({ className })}>
      <BaseSwitch.Thumb className={styles.thumb()} />
    </BaseSwitch.Root>
  );
}
