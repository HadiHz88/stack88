import { Dialog as BaseDialog } from '@base-ui/react/dialog';

import { dialogVariants } from './dialog.styles.js';
import type { DialogProps } from './dialog.types.js';

const styles = dialogVariants();

export function Dialog({ open, onOpenChange, title, description, children }: DialogProps) {
  return (
    <BaseDialog.Root onOpenChange={(next) => onOpenChange(next)} open={open}>
      <BaseDialog.Portal>
        <BaseDialog.Backdrop className={styles.backdrop()} />
        <BaseDialog.Popup className={styles.popup()}>
          <BaseDialog.Title className={styles.title()}>{title}</BaseDialog.Title>
          {description === undefined ? null : (
            <BaseDialog.Description className={styles.description()}>
              {description}
            </BaseDialog.Description>
          )}
          <div className={styles.body()}>{children}</div>
        </BaseDialog.Popup>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
}
