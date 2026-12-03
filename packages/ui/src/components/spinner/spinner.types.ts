import type { VariantProps } from '../../styles/tv.utils.js';
import type { spinnerVariants } from './spinner.styles.js';

export type SpinnerProps = VariantProps<typeof spinnerVariants> & {
  label?: string;
  className?: string;
};
