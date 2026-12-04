import type { ReactNode } from 'react';

export type RadioGroupProps = {
  value: string;
  onValueChange: (value: string) => void;
  children: ReactNode;
  'aria-label'?: string;
  'aria-labelledby'?: string;
  disabled?: boolean;
  className?: string;
};

export type RadioCardProps = {
  value: string;
  label: ReactNode;
  description?: ReactNode;
  disabled?: boolean;
};
