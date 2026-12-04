import { MagnifyingGlassIcon } from '@phosphor-icons/react';

import { cn } from '../../styles/tv.utils.js';
import { Input } from '../input/Input.js';
import type { SearchInputProps } from './search-input.types.js';

export function SearchInput({ className, ...props }: SearchInputProps) {
  return (
    <div className={cn('relative', className)}>
      <MagnifyingGlassIcon
        aria-hidden="true"
        className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted"
      />
      <Input {...props} className="ps-9" type="search" />
    </div>
  );
}
