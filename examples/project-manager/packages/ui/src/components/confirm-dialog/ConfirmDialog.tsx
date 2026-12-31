import { AlertDialog } from '@base-ui/react/alert-dialog';

import { Button } from '../button/Button.js';
import { dialogVariants } from '../dialog/dialog.styles.js';
import type { ConfirmDialogProps } from './confirm-dialog.types.js';

const styles = dialogVariants();

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  cancelLabel,
  onConfirm,
  tone = 'default',
  loading = false,
}: ConfirmDialogProps) {
  return (
    <AlertDialog.Root
      // Escape would otherwise close it mid-action, while both buttons are disabled.
      onOpenChange={(next) => {
        if (next || !loading) {
          onOpenChange(next);
        }
      }}
      open={open}
    >
      <AlertDialog.Portal>
        <AlertDialog.Backdrop className={styles.backdrop()} />
        <AlertDialog.Popup className={styles.popup()}>
          <AlertDialog.Title className={styles.title()}>{title}</AlertDialog.Title>
          {description === undefined ? null : (
            <AlertDialog.Description className={styles.description()}>
              {description}
            </AlertDialog.Description>
          )}
          <div className={styles.actions()}>
            <AlertDialog.Close disabled={loading} render={<Button variant="outline" />}>
              {cancelLabel}
            </AlertDialog.Close>
            <Button
              loading={loading}
              onClick={onConfirm}
              variant={tone === 'danger' ? 'danger' : 'primary'}
            >
              {confirmLabel}
            </Button>
          </div>
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
