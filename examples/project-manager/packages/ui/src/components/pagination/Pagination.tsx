import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react';

import { cn } from '../../styles/tv.utils.js';
import { Button } from '../button/Button.js';
import type { PaginationProps } from './pagination.types.js';

export function Pagination({
  label,
  summary,
  previousLabel,
  nextLabel,
  canPrevious,
  canNext,
  onPrevious,
  onNext,
  children,
  className,
}: PaginationProps) {
  return (
    <nav
      aria-label={label}
      className={cn('flex flex-wrap items-center justify-between gap-3 type-small', className)}
    >
      <div className="flex items-center gap-2">{children}</div>
      <div className="flex items-center gap-3">
        <span aria-live="polite" className="text-muted tabular-nums">
          {summary}
        </span>
        <div className="flex items-center gap-1.5">
          <Button
            aria-label={previousLabel}
            disabled={!canPrevious}
            onClick={onPrevious}
            size="sm"
            variant="outline"
          >
            <CaretLeftIcon aria-hidden="true" className="size-4 rtl:-scale-x-100" weight="bold" />
          </Button>
          <Button
            aria-label={nextLabel}
            disabled={!canNext}
            onClick={onNext}
            size="sm"
            variant="outline"
          >
            <CaretRightIcon aria-hidden="true" className="size-4 rtl:-scale-x-100" weight="bold" />
          </Button>
        </div>
      </div>
    </nav>
  );
}
