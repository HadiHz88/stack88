import { FunnelSimpleIcon } from '@phosphor-icons/react';

import type { FilterTriggerContentProps } from './filter-menu.types.js';

export function FilterTriggerContent({ label, activeLabel }: FilterTriggerContentProps) {
  return (
    <>
      <FunnelSimpleIcon aria-hidden="true" className="size-4 text-muted" />
      {label}
      {activeLabel === undefined ? null : (
        <span className="max-w-40 truncate border-s border-line ps-2 text-accent">
          {activeLabel}
        </span>
      )}
    </>
  );
}
