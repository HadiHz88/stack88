import { Badge } from '@stack88/ui';
import { CheckIcon } from '@stack88/ui/icons';

export function BadgeExample() {
  return (
    <div className="flex flex-wrap gap-2">
      <Badge>Draft</Badge>
      <Badge variant="accent">Admin</Badge>
      <Badge variant="success">
        <CheckIcon aria-hidden="true" className="size-3" weight="bold" />
        Paid
      </Badge>
      <Badge variant="warning">Expires soon</Badge>
      <Badge variant="danger">Banned</Badge>
    </div>
  );
}
