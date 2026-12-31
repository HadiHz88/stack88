import { Badge, cn, Text } from '@project-manager/ui';
import type { Icon } from '@project-manager/ui/icons';

type Props = {
  icon: Icon;
  label: string;
  stack: string;
  current?: string;
  className?: string;
};

export function AuthAsidePlate({ icon: PlateIcon, label, stack, current, className }: Props) {
  const isCurrent = current !== undefined;

  return (
    <li
      className={cn(
        'flex items-center gap-4 rounded-lg border bg-surface px-4 py-3.5 shadow-raised',
        isCurrent ? 'border-accent' : 'border-line',
        className,
      )}
    >
      <span
        className={cn(
          'grid size-10 shrink-0 place-items-center rounded-md',
          isCurrent
            ? 'bg-accent text-accent-ink shadow-ledge shadow-accent-strong'
            : 'bg-surface-subtle text-ink shadow-ledge-sm',
        )}
      >
        <PlateIcon aria-hidden="true" className="size-5" weight={isCurrent ? 'fill' : 'regular'} />
      </span>
      <span className="min-w-0 flex-1">
        <Text className="block" render={<span />} variant="subheading">
          {label}
        </Text>
        <Text className="block truncate" render={<span />} tone="muted" variant="small">
          {stack}
        </Text>
      </span>
      {isCurrent ? <Badge variant="accent">{current}</Badge> : null}
    </li>
  );
}
