import type { ReactNode } from 'react';

export type PaginationProps = {
  label: string;
  summary: ReactNode;
  previousLabel: string;
  nextLabel: string;
  canPrevious: boolean;
  canNext: boolean;
  onPrevious: () => void;
  onNext: () => void;
  children?: ReactNode;
  className?: string;
};
