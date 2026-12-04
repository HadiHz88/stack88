import type { ReactNode } from 'react';

export type DialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
};

export type DialogActionsProps = {
  children: ReactNode;
};

export type DialogCloseProps = {
  children: ReactNode;
  disabled?: boolean;
};
