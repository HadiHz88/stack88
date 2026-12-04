import { dialogVariants } from './dialog.styles.js';
import type { DialogActionsProps } from './dialog.types.js';

const styles = dialogVariants();

export function DialogActions({ children }: DialogActionsProps) {
  return <div className={styles.actions()}>{children}</div>;
}
