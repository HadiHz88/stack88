import type { ReactNode } from 'react';

export type ConfirmDialogTone = 'default' | 'danger';

export type ConfirmDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  confirmLabel: ReactNode;
  cancelLabel: ReactNode;
  onConfirm: () => void;
  tone?: ConfirmDialogTone;
  loading?: boolean;
};
