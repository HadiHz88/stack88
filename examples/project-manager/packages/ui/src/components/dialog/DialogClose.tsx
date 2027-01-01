import { Dialog as BaseDialog } from '@base-ui/react/dialog';

import { Button } from '../button/Button.js';
import type { DialogCloseProps } from './dialog.types.js';

export function DialogClose({ children, disabled = false }: DialogCloseProps) {
  return (
    <BaseDialog.Close disabled={disabled} render={<Button variant="outline" />}>
      {children}
    </BaseDialog.Close>
  );
}
