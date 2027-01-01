import { Separator } from './Separator.js';
import type { LabelledSeparatorProps } from './separator.types.js';

export function LabelledSeparator({ children }: LabelledSeparatorProps) {
  return (
    <div className="flex items-center gap-3 type-caption text-muted">
      <Separator aria-hidden="true" className="flex-1" />
      <span>{children}</span>
      <Separator aria-hidden="true" className="flex-1" />
    </div>
  );
}
