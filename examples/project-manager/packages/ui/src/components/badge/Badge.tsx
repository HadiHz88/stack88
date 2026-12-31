import { cn } from '../../styles/tv.utils.js';
import { badgeVariants } from './badge.styles.js';
import type { BadgeProps } from './badge.types.js';

export function Badge({ variant, className, ...props }: BadgeProps) {
  return <span {...props} className={cn(badgeVariants({ variant }), className)} />;
}
